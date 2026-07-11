export type DataMode = "live" | "demo";
export interface SourceMetadata { provider: "SoSoValue" | "SoDEX"; mode: DataMode; retrievedAt: string }
export interface ProviderResult<T> { data: T; source: SourceMetadata }
