export type Confidence = 'high' | 'medium' | 'low';
export interface ConfidenceContext {
    file: string;
    importers: string[];
}
export declare function calculateConfidence(ctx: ConfidenceContext): Confidence;
