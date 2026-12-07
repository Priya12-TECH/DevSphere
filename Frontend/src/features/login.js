import { api } from "../utils/axios"

export const login = async(token) => {
    try {
        const {data} = await api.post("/api/auth/login",{token})
        return data
    }
    catch(error){
       console.log(error)
       return null
    }
}

export const logoutUser = async () => {
    try {
        const { data } = await api.post("/api/auth/logout")
        return data
    } catch(error) {
        console.log("logout error", error)
        return null
    }
}

