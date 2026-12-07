import axios from "axios"
import dotenv from "dotenv"
dotenv.config()
const file_url = process.env.FILE_SERVICE_URL || "http://localhost:8003"

export const createFolder = async({projectId,parentId,name,userId}) => {
    try {
        const {data} = await axios.post(`${file_url}/create-folder`,
            {projectId,parentId,name},
            {headers:{
                "x-user-id":String(userId)
            }}
        )
        return data
    } catch(error){
        throw new Error(error)
    }
}
export const createFile = async({projectId, name, parentId, content = "",language = "plaintext",userId}) => {
    try {
        const {data} = await axios.post(`${file_url}/create-file`,
            {projectId, name, parentId, content ,language},
            {headers:{
                "x-user-id":String(userId)
            }}
        )
        return data
    } catch(error){
        throw new Error(error)
    }
}
export const updateFile = async({name,content="",userId,id}) => {
    try {
        const {data} = await axios.post(`${file_url}/update/${id}`,
            {name,content},
            {headers:{
                "x-user-id":String(userId)
            }}
        )
        return data
    } catch(error){
        throw new Error(error)
    }
}
export const deleteFile = async({userId,id}) => {
    try {
        const {data} = await axios.delete(`${file_url}/${id}`,
            {headers:{
                "x-user-id":String(userId)
            }}
        )
        return data
    } catch(error){
        throw new Error(error)
    }
}
export const getTree = async({projectId,userId}) => {
    try {
        const {data} = await axios.get(`${file_url}/tree/${projectId}`,
            {headers:{
                "x-user-id":String(userId)
            }}
        )
        return data
    } catch(error){
        throw new Error(error)
    }
}
export const getFile = async({id,userId}) => {
    try {
        const {data} = await axios.get(`${file_url}/${id}`,
            {headers:{
                "x-user-id":String(userId)
            }}
        )
        return data
    } catch(error){
        throw new Error(error)
    }
}