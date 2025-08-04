// --- START OF FILE src/services/grimoireApi.ts ---

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:8000/api/v10/grimoire';

// --- TYPE DEFINITIONS ---
export interface GrimoirePage {
  id: string;
  title: string;
  author: string;
  summary: string;
  content: string;
  tags: string[];
  created_at: string;
}

export interface TitleConcept {
  title: string;
  slug: string;
}

export interface GeneratedContent {
  content: string;
  summary: string;
}
export interface GrimoirePage {
  id: string;
  title: string;
  author: string;
  summary: string;
  content: string;
  tags: string[];
  created_at: string;
}
  title: string;
  created_at: string;
}
  author: string;
  summary: string;
export interface TitleConcept {
  title: string;
  slug: string;
}
  } catch (error) {
    console.error("Failed to retrieve scrolls from the Grimoire:", error);
    return [];
  } finally {
    clearTimeout(timeoutId);
  }
  created_at: string;
export interface TitleConcept {
export interface GeneratedContent {
  content: string;
  summary: string;
}
}

export const getAllScrolls = async (): Promise<GrimoirePage[]> => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 10000);
  
  try {
    const response = await fetch(`${API_BASE_URL}/scrolls`, {
      method: 'GET',
      signal: controller.signal
    });
    
    if (!response.ok) {
      throw new Error("The Grimoire's scrolls are currently sealed.");
    }
    
  } catch (error) {
    console.error(`Failed to retrieve the scroll '${slug}':`, error);
    return null;
  } finally {
    clearTimeout(timeoutId);
  }
  } catch (error) {
    console.error("Failed to retrieve scrolls from the Grimoire:", error);
    return [];
  } finally {
    clearTimeout(timeoutId);
  }
};

export const getScrollBySlug = async (slug: string): Promise<GrimoirePage | null> => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 10000);
  
  try {
    const response = await fetch(`${API_BASE_URL}/scrolls/${slug}`, {
      method: 'GET',
      signal: controller.signal
    });
    
    if (!response.ok) {
      throw new Error(`The scroll '${slug}' could not be found.`);
    }
    
    return await response.json();
  } catch (error) {
    console.error(`Failed to retrieve the scroll '${slug}':`, error);
    return null;
  } finally {
    clearTimeout(timeoutId);
  }
};
    summary: string;
}
const controller = new AbortController();
    const response = await fetch(`${API_BASE_URL}/scrolls`, {
    });
    clearTimeout(timeoutId);
// --- PUBLIC FUNCTIONS (for displaying the blog) ---
export const getAllScrolls = async (): Promise<GrimoirePage[]> => {
export const getAllScrolls = async (): Promise<GrimoirePage[]> => {
  try {
    const timeoutId = setTimeout(() => controller.abort(), 10000);
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 10000);
  
  try {
    const response = await fetch(`${API_BASE_URL}/scrolls`, {
      method: 'GET',
      signal: controller.signal
    });
    
    if (!response.ok) {
      throw new Error("The Grimoire's scrolls are currently sealed.");
    }
    
    return await response.json();
  } finally {
    clearTimeout(timeoutId);
  }
      signal: controller.signal
      throw new Error("The Grimoire's scrolls are currently sealed.");
    }
    const response = await fetch(`${API_BASE_URL}/scrolls`, {
      method: 'GET',
      signal: controller.signal
    });
      throw new Error("The Grimoire's scrolls are currently sealed.");
    return await response.json();
  } catch (error) {
    console.error("Failed to retrieve scrolls from the Grimoire:", error);
  }
};
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);
      signal: controller.signal
    });
    clearTimeout(timeoutId);
    if (!response.ok) {
      throw new Error("The Grimoire's scrolls are currently sealed.");
    }
    return await response.json();
  } catch (error) {
export const getScrollBySlug = async (slug: string): Promise<GrimoirePage | null> => {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);
    const response = await fetch(`${API_BASE_URL}/scrolls/${slug}`, {
    clearTimeout(timeoutId);
    if (!response.ok) {
      throw new Error(`The scroll '${slug}' could not be found.`);
    }
    });
    if (!response.ok) {
    }
    return await response.json();
  } catch (error) {
    console.error(`Failed to retrieve the scroll '${slug}':`, error);
    return null;
};
  }
};
  }
    const response = await fetch(`${API_BASE_URL}/scrolls`);
    if (!response.ok) {
      throw new Error("The Grimoire's scrolls are currently sealed.");
    }
    return await response.json();
  } catch (error) {
    console.error("Failed to retrieve scrolls from the Grimoire:", error);
    return [];
  }
};
export const getScrollBySlug = async (slug: string): Promise<GrimoirePage | null> => {
  try {
    const response = await fetch(`${API_BASE_URL}/scrolls/${slug}`);
    if (!response.ok) {
      throw new Error(`The scroll '${slug}' could not be found.`);
export const updateScroll = async (
  id: string,
  pageData: { title?: string; summary?: string; content?: string; tags?: string[]; slug?: string },
  adminKey: string
): Promise<{ success: boolean; message: string }> => {
  try {
    const response = await fetch(`${API_BASE_URL}/scrolls/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'x-admin-api-key': adminKey },
      body: JSON.stringify(pageData),
    });
    
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.detail || "The Oracle could not amend the scroll.");
    }
    
    return { success: true, message: "The scroll has been successfully updated." };
  } catch (error: any) {
    console.error("Failed to update the scroll:", error);
    return { success: false, message: error.message };
  }
};
    return await response.json();
  } catch (error) {
export const updateScroll = async (
    pageData: { title?: string; summary?: string; content?: string; tags?: string[]; slug?: string },
    adminKey: string
  ): Promise<{ success: boolean; message: string }> => {
      const response = await fetch(`${API_BASE_URL}/scrolls/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'x-admin-api-key': adminKey },
        body: JSON.stringify(pageData),
      });
      const data = await response.json();
      return { success: true, message: "The scroll has been successfully updated." };
    } catch (error: any) {
      console.error("Failed to update the scroll:", error);
      return { success: false, message: error.message };
export const updateScroll = async (
  id: string,
  pageData: { title?: string; summary?: string; content?: string; tags?: string[]; slug?: string },
  adminKey: string
export const createScroll = async (
  pageData: { title: string; summary: string; content: string; tags: string[]; slug?: string },
  adminKey: string
): Promise<{ success: boolean; message: string }> => {
  try {
    const response = await fetch(`${API_BASE_URL}/inscribe`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-admin-api-key': adminKey },
      body: JSON.stringify(pageData),
    });
    
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.detail || "The Oracle rejected the inscription.");
    }
    
    return { success: true, message: "The scroll has been successfully inscribed." };
  } catch (error: any) {
    console.error("Failed to inscribe the scroll:", error);
    return { success: false, message: error.message };
  }
};
  id: string,
  pageData: { title?: string; summary?: string; content?: string; tags?: string[]; slug?: string },
  adminKey: string
): Promise<{ success: boolean; message: string }> => {
  };
    return null;
        headers: { 'Content-Type': 'application/json', 'x-admin-api-key': adminKey },
};


// --- ADMIN FUNCTIONS (for managing the blog) ---

export const createScroll = async (
  pageData: { title: string; summary: string; content: string; tags: string[]; slug?: string },
): Promise<{ success: boolean; message: string }> => {
      body: JSON.stringify(pageData),
    });
  try {
    const response = await fetch(`${API_BASE_URL}/inscribe`, {
export const createScroll = async (
  pageData: { title: string; summary: string; content: string; tags: string[]; slug?: string },
  adminKey: string
): Promise<{ success: boolean; message: string }> => {
      headers: { 'Content-Type': 'application/json', 'x-admin-api-key': adminKey },
      body: JSON.stringify(pageData),
    const data = await response.json();
    if (!response.ok) { throw new Error(data.detail || "The Oracle rejected the inscription."); }
    return { success: true, message: "The scroll has been successfully inscribed." };
    if (!response.ok) { throw new Error(data.detail || "The Oracle rejected the inscription."); }
  } catch (error: any) {
    console.error("Failed to inscribe the scroll:", error);
    return { success: false, message: error.message };
  }
};
export const updateScroll = async (
    pageData: { title?: string; summary?: string; content?: string; tags?: string[]; slug?: string },
    adminKey: string
  ): Promise<{ success: boolean; message: string }> => {
export const deleteScroll = async (id: string, adminKey: string): Promise<{ success: boolean; message: string }> => {
  try {
    const response = await fetch(`${API_BASE_URL}/scrolls/${id}`, {
      method: 'DELETE',
      headers: { 'x-admin-api-key': adminKey },
    });
    
    if (!response.ok) {
      let errorMessage = "The Oracle refused to banish the scroll.";
      try {
        const data = await response.json();
        errorMessage = data.detail || errorMessage;
      } catch (parseError) {
        // Response might not be JSON
      }
      throw new Error(errorMessage);
    }
    
    return { success: true, message: "The scroll has been banished from the Grimoire." };
  } catch (error: any) {
    console.error("Failed to delete the scroll:", error);
    return { success: false, message: error.message };
  }
};
      const response = await fetch(`${API_BASE_URL}/scrolls/${id}`, {
        method: 'PUT',
export const deleteScroll = async (id: string, adminKey: string): Promise<{ success: boolean; message: string }> => {
    try {
        const response = await fetch(`${API_BASE_URL}/scrolls/${id}`, {
            method: 'DELETE',
            headers: { 'x-admin-api-key': adminKey },
        });
        if (!response.ok) {
            let errorMessage = "The Oracle refused to banish the scroll.";
            try {
                const data = await response.json();
                errorMessage = data.detail || errorMessage;
            } catch (parseError) {
                // Response might not be JSON
            }
            throw new Error(errorMessage);
        }
        return { success: true, message: "The scroll has been banished from the Grimoire." };
    } catch (error: any) {
        console.error("Failed to delete the scroll:", error);
        return { success: false, message: error.message };
    }
};
        body: JSON.stringify(pageData),
      });
      const data = await response.json();
      if (!response.ok) { throw new Error(data.detail || "The Oracle could not amend the scroll."); }
export const deleteScroll = async (id: string, adminKey: string): Promise<{ success: boolean; message: string }> => {
    try {
        const response = await fetch(`${API_BASE_URL}/scrolls/${id}`, {
            method: 'DELETE',
            headers: { 'x-admin-api-key': adminKey },
        });
        if (!response.ok) {
            let errorMessage = "The Oracle refused to banish the scroll.";
            try {
                const data = await response.json();
                errorMessage = data.detail || errorMessage;
            } catch (parseError) {
                // Response might not be JSON
            }
            throw new Error(errorMessage);
        }
        return { success: true, message: "The scroll has been banished from the Grimoire." };
    } catch (error: any) {
        console.error("Failed to delete the scroll:", error);
        return { success: false, message: error.message };
    }
};
    } catch (error: any) {
      console.error("Failed to update the scroll:", error);
      return { success: false, message: error.message };
    }
  };

export const deleteScroll = async (id: string, adminKey: string): Promise<{ success: boolean; message: string }> => {
    try {
        const response = await fetch(`${API_BASE_URL}/scrolls/${id}`, {
            headers: { 'x-admin-api-key': adminKey },
        });
        if (!response.ok) {
            const data = await response.json();
            throw new Error(data.detail || "The Oracle refused to banish the scroll.");
        }
        return { success: true, message: "The scroll has been banished from the Grimoire." };
    } catch (error: any) {
        console.error("Failed to delete the scroll:", error);
            try {
                const data = await response.json();
                errorMessage = data.detail || errorMessage;
            } catch (parseError) {
                // Response might not be JSON
            }
            throw new Error(errorMessage);
    }
};

        const response = await fetch(`${API_BASE_URL}/scrolls/${id}`, {
            method: 'DELETE',
            headers: { 'x-admin-api-key': adminKey },
        });

export const generateTitles = async (topic: string, adminKey: string): Promise<TitleConcept[]> => {
    try {
        const response = await fetch(`${API_BASE_URL}/generate-titles`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'x-admin-api-key': adminKey },
        });
        if (!response.ok) {
export const generateTitles = async (topic: string, adminKey: string): Promise<TitleConcept[]> => {
  try {
    const response = await fetch(`${API_BASE_URL}/generate-titles`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-admin-api-key': adminKey },
      body: JSON.stringify({ topic })
    });
    
    if (!response.ok) {
      const data = await response.json();
      throw new Error(data.detail || "Saga could not divine any titles.");
    }
    
    const data = await response.json();
    return data.concepts || [];
  } catch (error) {
    console.error("Failed to generate titles:", error);
    return [];
  }
};
            throw new Error(data.detail || "Saga could not divine any titles.");
        }
        const data = await response.json();
        return data.concepts || [];
    } catch (error) {
        console.error("Failed to generate titles:", error);
        return [];
    }
        const response = await fetch(`${API_BASE_URL}/generate-titles`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'x-admin-api-key': adminKey },
            body: JSON.stringify({ topic })
        });

export const generateContent = async (title: string, topic: string, adminKey: string): Promise<GeneratedContent | null> => {
    try {
        const response = await fetch(`${API_BASE_URL}/generate-content`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'x-admin-api-key': adminKey },
            body: JSON.stringify({ title, topic }),
        });
        if (!response.ok) {
            const data = await response.json();
            throw new Error(data.detail || "Saga could not generate the scroll's content.");
        }
        return await response.json();
    } catch (error) {
        console.error("Failed to generate content:", error);
        return null;
    }
};

// --- END OF FILE src/services/grimoireApi.ts ---