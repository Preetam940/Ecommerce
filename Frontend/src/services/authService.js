import axios from "axios";

async function refreshAccessToken() {
    return axios.post(
        "http://localhost:8000/api/auth/refresh-token",
        {},
        { withCredentials: true }
    );
}

export default refreshAccessToken;