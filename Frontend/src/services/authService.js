import axios from "axios";

async function refreshAccessToken() {
    return axios.post(
        `${import.meta.env.VITE_API_BASE_URL}/api/auth/refresh-token`,
        {},
        { withCredentials: true }
    );
}

export default refreshAccessToken;