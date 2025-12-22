import { AuthContextProps, DecodedTokenProps, UserProps } from "@/types";
import { useRoute } from "@react-navigation/native";
import {  useRouter } from "expo-router";
import { createContext, ReactNode, useContext, useEffect, useState } from "react";
import AsyncStorage from '@react-native-async-storage/async-storage';
import { jwtDecode } from "jwt-decode";
import { login, register } from "@/services/authService";
import { connectSocket, disconnectSocket } from "@/socket/socket";



export const AuthContext = createContext<AuthContextProps>({
    token:null,
    user:null,
    signIn: async()=>{},
    signUp: async()=>{},
    signOut: async()=>{},
    updateToken:async()=>{}

})

export  const AuthProvider = ({children}:{children:ReactNode})=>{
    const [token,setToken] =useState<string |null>(null);
    const [user ,setUser] = useState<UserProps | null>(null);
    const router = useRouter();

    useEffect(()=>{
        loadToken();
    },[])
   
    const loadToken = async ()=>{
         
        const storedToken = await AsyncStorage.getItem("token");
        // console.log("storedToken",storedToken)
        if(storedToken){
            try {
                const decoded = jwtDecode<DecodedTokenProps>(storedToken);

                if(decoded.exp && decoded.exp< Date.now()/1000){
                    // token has expired ,navigate to welcome page

                    await AsyncStorage.removeItem('token');
                    gotoWelcomePage();
                    return;
                }
                // console.log(storedToken);
                setToken(storedToken);
                await connectSocket();
                setUser(decoded.user);
                gotoHomePage();
            } catch (error:any) {
                gotoWelcomePage();
                console.log('failed to decode token',error)
            }
        }
        else{
            gotoWelcomePage();
        }
    }

    const gotoHomePage = ()=>{
            setTimeout(()=>{
                router.replace('/(main)/home')
            },1500)
    }
    const gotoWelcomePage = ()=>{
              setTimeout(()=>{
                router.replace('/(auth)/welcome')
            },1500)
    }

    const updateToken = async (token:string)=>{
        if(token){
            // console.log(token,"73")
            setToken(token);
            await AsyncStorage.setItem("token",token);
            const decoded = jwtDecode<DecodedTokenProps>(token);
            // console.log("decoded token",decoded);
            setUser(decoded.user)
        }
    }

    const signIn = async (email:string,password:string)=>{
     const response = await login(email,password);
    //  console.log("tm",response.token)
     await updateToken(response.token);
    //  console.log("mytoken",token)
     await connectSocket();
    //  console.log("socked my")
     router.replace("/(main)/home");

}

const signUp = async (email:string,password:string,name:string,avatar?:string|null)=>{
     const response = await register(email,password,name ,avatar);
     await updateToken(response.token);
      await connectSocket();
     router.replace("/(main)/home");

}
const signOut = async ()=>{
    setToken(null);
    setUser(null);
    await AsyncStorage.removeItem("token");
    disconnectSocket()
    router.replace("/(auth)/welcome")
};

 return (
    <AuthContext.Provider value ={{token,user, signUp,signIn,signOut,updateToken}}  
    >
        {children}
    </AuthContext.Provider>
 )
    
}

export const useAuth = ()=>useContext(AuthContext)
