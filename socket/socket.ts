import { API_URL } from '@/constants';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {io,Socket} from 'socket.io-client'

let socket : Socket| null =null;

export async function connectSocket():Promise<Socket>{
    const token = await AsyncStorage.getItem("token");
    // console.log(token)
//     const keys = await AsyncStorage.getAllKeys();
// console.log("AsyncStorage keys:", keys);
// console.log("sockettoken",token)

    if(!token){
        throw new Error("no token found user must login first");


    }
    if(!socket){
        socket = io(API_URL,{
            auth:{token},
            transports: ["websocket"],
        })

        // wait for connection
        await new Promise((resolve)=>{
             socket?.on("connect",()=>{
                console.log("Socked connected", socket?.id);
                resolve(true);
             })
        })

        socket.on('disconnect',()=>{
            console.log('Socket disconnected')
        })
    }

    return socket;
}

export function getSocket():Socket | null{
    return socket;
}

export function disconnectSocket(): void {
     if(socket){
        socket.disconnect();
        socket=null;
     }
}