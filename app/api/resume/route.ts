import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { geminiService } from '@/lib/services/gemini';
import { resumeParser } from '@/lib/services/resume-parser';
import { validateResumeData, getFieldsNeedingAttention } from '@/lib/services/resume-validator';
import { ResumeData } from '@/lib/types';

export async function POST(request: NextRequest) {
  console.log('[API /resume] Starting resume parse...');

  // Check for guest/demo mode header or sample data flag
  const isGuestMode = request.headers.get('x-guest-mode') === 'true';
  
  // Authentication Check (skip for guest mode)
  if (!isGuestMode) {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({
        success: false,
        error: 'Unauthorized. Please sign in to use this feature.'
      }, { status: 401 });
    }
  }

  try {
    const { text, base64, mimeType } = await request.json();

    if (!text && !base64) {
      console.log('[API /resume] Error: No text or base64 provided');
      return NextResponse.json({
        success: false,
        error: 'Invalid input: text or file content required'
      }, { status: 400 });
    }

    console.log('[API /resume] Input received. Text length:', text?.length || 0, 'Base64:', !!base64);

    let aiParsedData: ResumeData;
    let usedFallback = false;

    // Try Gemini first, fallback to local parser on quota errors
    try {
      console.log('[API /resume] Calling Gemini service...');

      if (base64 && mimeType) {
        console.log(`[API /resume] Using Multimodal Parse (${mimeType})`);
        aiParsedData = await geminiService.parseResumeMultimodal(base64, mimeType);
      } else {
        console.log('[API /resume] Using text parse');
        aiParsedData = await geminiService.parseResume(text);
      }
      console.log('[API /resume] Gemini parse SUCCESS. Profile name:', aiParsedData?.profile?.name);

    } catch (geminiError: any) {
      const errorMsg = geminiError.message || '';

      // Check if it's a quota/rate limit error (429)
      if (errorMsg.includes('429') || errorMsg.includes('quota') || errorMsg.includes('Too Many Requests')) {
        console.warn('[API /resume] Gemini quota exceeded. Using local fallback parser...');
        usedFallback = true;

        // Use local regex-based parser
        const localParsed = await resumeParser.parse(text || '');

        // Convert to ResumeData format
        aiParsedData = {
          profile: {
            name: localParsed.profile.name || 'Candidate',
            email: localParsed.profile.email || '',
            phone: localParsed.profile.phone || '',
            location: localParsed.profile.location || '',
            title: localParsed.profile.title || 'Professional',
            summary: localParsed.profile.summary || '',
            linkedin: localParsed.profile.linkedin || '',
            github: localParsed.profile.github || '',
            website: localParsed.profile.website || ''
          },
          experience: localParsed.experience.map(exp => ({
            company: exp.company || '',
            role: exp.role || '',
            start_date: exp.start_date || '',
            end_date: exp.end_date || 'Present',
            current: exp.current || false,
            location: exp.location || '',
            description: exp.description || '',
            achievements: exp.achievements || [],
            tech_stack: []
          })),
          education: localParsed.education.map(edu => ({
            institution: edu.institution || '',
            degree: edu.degree || '',
            field: edu.field || '',
            start_date: edu.start_date || '',
            end_date: edu.end_date || '',
            gpa: edu.gpa || ''
          })),
          skills: {
            languages: localParsed.skills.languages || [],
            frameworks: localParsed.skills.frameworks || [],
            libraries: localParsed.skills.libraries || [],
            databases: localParsed.skills.databases || [],
            cloud: localParsed.skills.cloud || [],
            tools: localParsed.skills.tools || [],
            devops: localParsed.skills.devops || [],
            system_design: localParsed.skills.system_design || [],
            ml_ai: localParsed.skills.ml_ai || []
          },
          projects: localParsed.projects.map(proj => ({
            name: proj.name || '',
            description: proj.description || '',
            tech_stack: proj.tech_stack || [],
            role: proj.role || '',
            github_url: proj.github_url || '',
            key_features: []
          })),
          confidence_map: {},
          gap_signals: [],
          extracted_at: new Date().toISOString()
        };

        console.log('[API /resume] Local fallback parse complete. Profile:', aiParsedData.profile.name);
      } else {
        // Non-quota error - re-throw
        console.error('[API /resume] GEMINI ERROR:', geminiError.message);
        return NextResponse.json({
          success: false,
          error: `AI Service Error: ${geminiError.message}`
        }, { status: 500 });
      }
    }

    // Generate Confidence Map
    const confidenceMap = resumeParser.generateConfidenceMap({
      profile: aiParsedData.profile,
      skills: aiParsedData.skills,
      experience: aiParsedData.experience,
      projects: aiParsedData.projects,
      education: aiParsedData.education || [],
      rawText: text
    });

    const finalResumeData: ResumeData = {
      ...aiParsedData,
      confidence_map: confidenceMap
    };

    // Phase 4: Run validation
    const validationResult = validateResumeData(finalResumeData);
    const fieldsNeedingAttention = getFieldsNeedingAttention(finalResumeData);

    console.log('[API /resume] Parse complete. Used fallback:', usedFallback, 'Validation score:', validationResult.overallScore);
    return NextResponse.json({
      success: true,
      data: finalResumeData,
      meta: {
        usedFallback,
        validationScore: validationResult.overallScore,
        fieldsNeedingAttention,
        suggestions: validationResult.suggestions,
        issueCount: validationResult.issues.length
      }
    });

  } catch (error: any) {
    console.error('[API /resume] UNHANDLED ERROR:', error.message);
    console.error('[API /resume] Stack:', error.stack);
    return NextResponse.json({
      success: false,
      error: error.message || 'Failed to parse resume'
    }, { status: 500 });
  }
}


