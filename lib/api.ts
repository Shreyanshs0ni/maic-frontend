
const BASE_URL = "127.0.0.1"; 

export const api = {
  async uploadAudio(uri: string) {
    const formData = new FormData();
    formData.append("file", {
      uri,
      type: "audio/m4a",
      name: "audio.m4a",
    } as any);

    const res = await fetch(`${BASE_URL}/entries`, {
      method: "POST",
      body: formData,
    });
    if (!res.ok) throw new Error("Upload failed");
    return res.json();
  },

  async getEntries(category?: string) {
    const url = category
      ? `${BASE_URL}/entries?category=${category}`
      : `${BASE_URL}/entries`;
    const res = await fetch(url);
    if (!res.ok) throw new Error("Failed to fetch entries");
    return res.json();
  },

  async getEntry(id: string) {
    const res = await fetch(`${BASE_URL}/entries/${id}`);
    if (!res.ok) throw new Error("Failed to fetch entry");
    return res.json();
  },

  async updateEntry(
    id: string,
    data: { category?: string; title?: string; tags?: string[] },
  ) {
    const res = await fetch(`${BASE_URL}/entries/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error("Failed to update entry");
    return res.json();
  },
};
