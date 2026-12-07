import { api } from "../utils/axios"
export const me = async () => {
    try {
        const { data } = await api.get("/api/me")
        return data || null
    }
    catch (error) {
        return null
    }
}
