// OneDrive/SharePoint File Picker v8 wrapper
// Docs: https://learn.microsoft.com/onedrive/developer/controls/file-pickers/js-v72/open-file
declare global {
  interface Window {
    OneDrive?: any;
  }
}

function loadPickerScript(): Promise<void> {
  if (window.OneDrive) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = "https://js.live.net/v7.2/OneDrive.js";
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error("OneDrive Picker konnte nicht geladen werden."));
    document.head.appendChild(s);
  });
}

export type PickedItem = {
  id: string;
  name: string;
  size: number;
  mimeType: string;
  lastModifiedDateTime: string;
  webUrl: string;
};

export async function pickFile(accessToken: string): Promise<PickedItem> {
  await loadPickerScript();
  return new Promise((resolve, reject) => {
    const odOptions = {
      clientId: "ignored-when-token-provided",
      action: "share", // allows reading metadata; no upload/copy
      multiSelect: false,
      advanced: {
        filter: "",
        accessToken, // Use Graph token
        // optional: set `redirectUri` if needed
      },
      success: (files: any) => {
        try {
          const item = files.value[0];
          resolve({
            id: item.id,
            name: item.name,
            size: item.size,
            mimeType: item.file ? item.file.mimeType : item.package ? "application/octet-stream" : "application/octet-stream",
            lastModifiedDateTime: item.lastModifiedDateTime,
            webUrl: item.webUrl,
          });
        } catch (e) {
          reject(e);
        }
      },
      cancel: () => reject(new Error("Auswahl abgebrochen.")),
      error: (e: any) => reject(new Error(e?.message || "File Picker Fehler")),
    };
    window.OneDrive.open(odOptions);
  });
}
