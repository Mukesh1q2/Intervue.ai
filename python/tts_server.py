
import os
import io
import torch
import numpy as np
import scipy.io.wavfile
from fastapi import FastAPI, HTTPException, Body
from fastapi.responses import Response
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from kokoro import KPipeline
from faster_whisper import WhisperModel
import tempfile
import shutil


# Initialize FastAPI app
app = FastAPI(title="Kokoro TTS Backend")

# Enable CORS for frontend connection
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allows all origins (for dev)
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- Configuration ---
# You might need to adjust paths based on where you downloaded the model weights
# Ensure you have installed: pip install fastapi uvicorn torch kokoro-onnx soundfile
# Or the specific requirements for 'kokoro' package if using the official one.

PARAMS = {
    "sample_rate": 24000,
    "device": "cuda" if torch.cuda.is_available() else "cpu"
}

print(f"Loading Kokoro-82M on {PARAMS['device']}...")

# Initialize Pipeline (English)
try:
    # 'a' = American English, 'b' = British English
    # We load 'a' by default, the pipeline usually handles switching or we might need multiple pipes
    pipeline = KPipeline(lang_code='a', device=PARAMS['device']) 
    print("Kokoro Model Loaded Successfully.")
except Exception as e:
    print(f"FAILED to load Kokoro Model: {e}")
    print("Ensure you have the model weights and 'kokoro' package installed correctly.")
    pipeline = None

# Initialize Whisper (STT)
try:
    print(f"Loading Whisper 'base' on {PARAMS['device']}...")
    # 'base' is a good balance of speed/accuracy for local. 'tiny' is faster but dumber.
    whisper_model = WhisperModel("base", device=PARAMS['device'], compute_type="float16" if PARAMS['device'] == "cuda" else "int8")
    print("Whisper Model Loaded Successfully.")
except Exception as e:
    print(f"FAILED to load Whisper Model: {e}")
    print("Ensure 'faster-whisper' is installed: pip install faster-whisper")
    whisper_model = None

# Voice Mapping
# Maps our frontend IDs to Kokoro voice naming convention
VOICE_MAP = {
    "af_bella": "af_bella",       # US Female
    "am_michael": "am_michael",   # US Male
    "bf_emma": "bf_emma",         # UK Female
    "bm_george": "bm_george",     # UK Male
    "af_sara": "af_sara",         # US Female 2
    "am_adam": "am_adam",         # US Male 2
    # Add Hindi mapping if Kokoro supports 'h' LangCode, typically requires separate pipeline
}

class TTSRequest(BaseModel):
    text: str
    voice: str = "af_bella"
    speed: float = 1.0
    pitch: float = 1.0 # Kokoro might not support pitch directly in basic API, we'll ignore or post-process

@app.get("/health")
def health_check():
    return {
        "status": "ok", 
        "device": PARAMS['device'], 
        "tts_loaded": pipeline is not None,
        "stt_loaded": whisper_model is not None
    }

@app.post("/tts")
async def generate_tts(request: TTSRequest):
    if not pipeline:
        raise HTTPException(status_code=500, detail="TTS Model not initialized.")

    text = request.text.strip()
    if not text:
        raise HTTPException(status_code=400, detail="Text is empty.")

    voice_key = VOICE_MAP.get(request.voice, "af_bella")
    
    try:
        # Generate Audio
        # pipeline returns generator, we consume it
        # Generator yields objects with (graphemes, phonemes, audio)
        
        # We need to concatenate if multiple segments, but usually for one sentence it's one.
        # Let's simple iterate and collect audio.
        
        generator = pipeline(
            text, 
            voice=voice_key, 
            speed=request.speed, 
            split_pattern=r'\n+' # Don't split sentences too aggressively
        )
        
        audio_segments = []
        for i, (gs, ps, audio) in enumerate(generator):
             audio_segments.append(audio)
        
        if not audio_segments:
             raise HTTPException(status_code=500, detail="No audio generated.")

        # Concatenate all segments
        full_audio = np.concatenate(audio_segments)
        
        # Convert to WAV in memory
        output_buffer = io.BytesIO()
        scipy.io.wavfile.write(output_buffer, PARAMS['sample_rate'], full_audio)
        output_buffer.seek(0)
        
        return Response(content=output_buffer.read(), media_type="audio/wav")

    except Exception as e:
        print(f"TTS Generation Error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

from fastapi import UploadFile, File

@app.post("/stt")
async def transcribe_audio(file: UploadFile = File(...)):
    if not whisper_model:
        raise HTTPException(status_code=500, detail="STT Model not initialized.")
    
    try:
        # Save temp file because faster_whisper needs a path or file-like object
        # It handles file-like objects but sometimes requires specific formats.
        # Temp file is safest.
        with tempfile.NamedTemporaryFile(delete=False, suffix=".wav") as tmp:
            shutil.copyfileobj(file.file, tmp)
            tmp_path = tmp.name
        
        segments, info = whisper_model.transcribe(tmp_path, beam_size=5)
        
        full_text = "".join([segment.text for segment in segments]).strip()
        
        # Cleanup
        os.remove(tmp_path)
        
        return {"text": full_text, "language": info.language, "probability": info.language_probability}

    except Exception as e:
        print(f"STT Error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
