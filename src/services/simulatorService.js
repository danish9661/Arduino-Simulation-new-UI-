import axios from 'axios';

const COMPILER_URL = import.meta.env.VITE_API_BASE_URL ? `${import.meta.env.VITE_API_BASE_URL}` : 'http://localhost:5000/api';

/**
 * Sends Arduino C++ code to the backend compiler.
 * @param {string} code - The C++ code to compile
 * @param {string[]} libraries - Library names from libraries.txt to ensure are installed
 * @param {string[]} customLibIds - IDs of uploaded custom zip libraries (isolated per-compile)
 */
export async function compileCode(code, libraries = [], customLibIds = []) {
    try {
        const response = await axios.post(`${COMPILER_URL}/compile`, { code, libraries, customLibIds });
        if (response.data && response.data.hex) {
            return response.data;
        }
        throw new Error('No hex returned from compiler');
    } catch (error) {
        if (error.response && error.response.data && error.response.data.details) {
            throw new Error(`Compilation Failed:\n${error.response.data.details}`);
        }
        throw error;
    }
}

/**
 * Fetches the list of installed libraries from the backend.
 */
export async function fetchInstalledLibraries() {
    const response = await axios.get(`${COMPILER_URL}/lib-list`);
    return response.data.libraries || [];
}

/**
 * Searches for libraries in the Arduino registry.
 */
export async function searchLibraries(query) {
    const response = await axios.get(`${COMPILER_URL}/lib-search?q=${encodeURIComponent(query)}`);
    return response.data.libraries || [];
}

/**
 * Admin-only: Install a library on the backend server.
 */
export async function installLibrary(name) {
    const response = await axios.post(`${COMPILER_URL}/admin/lib-install`, { name });
    return response.data;
}

/**
 * Admin-only: Uninstall a library from the backend.
 */
export async function uninstallLibrary(name) {
    const response = await axios.post(`${COMPILER_URL}/admin/lib-uninstall`, { name });
    return response.data;
}

/**
 * Upload a custom Arduino library as a zip file (isolated per-compile).
 * @param {File} zipFile - The zip File object from an <input type="file">
 * @returns {Promise<{ libId: string, libName: string }>}
 */
export async function uploadZipLibrary(zipFile) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = async (e) => {
            try {
                // Convert ArrayBuffer to base64
                const bytes = new Uint8Array(e.target.result);
                let binary = '';
                for (let i = 0; i < bytes.byteLength; i++) {
                    binary += String.fromCharCode(bytes[i]);
                }
                const zipBase64 = btoa(binary);
                const response = await axios.post(`${COMPILER_URL}/lib-upload-zip`, {
                    zipBase64,
                    fileName: zipFile.name
                });
                resolve(response.data);
            } catch (err) {
                reject(err);
            }
        };
        reader.onerror = reject;
        reader.readAsArrayBuffer(zipFile);
    });
}

/**
 * Sends a custom component to the backend to be permanently installed.
 */
export async function approveCustomComponent(componentPayload) {
    const response = await axios.post(`${COMPILER_URL}/admin/components/approve`, componentPayload);
    return response.data;
}

/**
 * Rejects a specific component submission by its unique submissionId.
 */
export async function rejectCustomComponent(submissionId) {
    const response = await axios.delete(`${COMPILER_URL}/admin/components/reject/${submissionId}`);
    return response.data;
}

/**
 * Admins fetching the pending components
 */
export async function fetchPendingComponents() {
    const response = await axios.get(`${COMPILER_URL}/admin/components/pending`);
    return response.data.components || [];
}

/**
 * Users submitting a component for admin review
 */
export async function submitCustomComponent(payload) {
    const response = await axios.post(`${COMPILER_URL}/components/submit`, payload);
    return response.data;
}

export async function getInstalledComponents() {
    const response = await axios.get(`${COMPILER_URL}/admin/components/installed`);
    return response.data.components || [];
}

export async function deleteInstalledComponent(id) {
    const response = await axios.delete(`${COMPILER_URL}/admin/components/installed/${id}`);
    return response.data;
}

export async function backupInstalledComponents() {
    const response = await axios.get(`${COMPILER_URL}/admin/components/backup`);
    return response.data.components || [];
}

/**
 * Fetches all installed (approved) components with their full source file contents.
 * Used by SimulatorPage to inject approved components into the local runtime registry.
 */
export async function fetchInstalledComponentsWithFiles() {
    const response = await axios.get(`${COMPILER_URL}/admin/components/backup`);
    return response.data.components || [];
}
