import { API_URL } from "@/constants";
import axios from "axios";


export const login = async(
    email:string,
    password:string
):Promise<{token:string}>=>{
    try {
        const  response= await axios.post(`${API_URL}/api/auth/login`,{
            email,
            password
        })

//    console.log(response.data)
        return response.data
    } catch (error :any) {
       console.log("Error in login service:", error); 
       const msg = error?.response?.data?.msg || "Login failed";
       throw new Error(msg);
    }
}

export const register = async(
    name:string,
    email:string,
    password:string,
     avatar?:string|null,
):Promise<{token:string}>=>{
    try {
        // console.log("Registering user with:", {name, email, password, avatar});
        const  response= await axios.post(`${API_URL}/api/auth/register`,{
            email,
            password,
            name,
            avatar,
        })


        return response.data
    } catch (error :any) {
       console.log("Error in register service:", error); 
       const msg = error?.response?.data?.msg || "Registration failed";
       throw new Error(msg);
    }
}