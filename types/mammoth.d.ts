// Type declarations for mammoth
declare module 'mammoth' {
  interface ExtractRawTextOptions {
    arrayBuffer: ArrayBuffer;
  }

  interface RawTextResult {
    value: string;
    message?: string;
  }

  interface ConvertToHtmlResult {
    value: string;
    messages: Array<{ type: string; message: string }>;
  }

  interface ConvertToHtmlOptions {
    arrayBuffer: ArrayBuffer;
    transformDocument?: (element: unknown) => unknown;
  }

  export function extractRawText(options: ExtractRawTextOptions): Promise<RawTextResult>;
  export function convertToHtml(options: ConvertToHtmlOptions): Promise<ConvertToHtmlResult>;
  export function extractRawTextFromLegacyFile(input: { path: string }): Promise<RawTextResult>;
}

export = mammoth;
export as namespace mammoth;
