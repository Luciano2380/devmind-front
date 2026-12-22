export interface SystemResponse {
  id: string | null;
  name: string;
  repositoryUrl: string;
  team: string;
  type: string | null;
  docsUrls: string[];
  description: string | null;
  filePath: string | null;
  createdAt: string;
}
