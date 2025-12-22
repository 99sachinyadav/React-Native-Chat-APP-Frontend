import { getSocket } from "./socket";

export const updateProfile = (payload:any,off:boolean = false)=>{
    const socket = getSocket();
    if(!socket){
        console.log("Socket is not connected");
        return
    }
    // console.log(payload)
    if(off){
        // turn off listning the event
        socket.off("updateprofile",payload);//  payload is the callback to off socket
    }
    else if(typeof payload == 'function'){
        socket.on("updateprofile",payload); // payload as callback for this event
    }
    else{
        socket.emit("updateprofile",payload);//sending payload as data
    }
}
export const getContacts = (payload:any,off:boolean = false)=>{
    const socket = getSocket();
    if(!socket){
        console.log("Socket is not connected");
        return
    }
    // console.log(payload)
    if(off){
        // turn off listning the event
        socket.off("getContacts",payload);//  payload is the callback to off socket
    }
    else if(typeof payload == 'function'){
        socket.on("getContacts",payload); // payload as callback for this event
    }
    else{
        socket.emit("getContacts",payload);//sending payload as data
    }
}
export const newConversation = (payload:any,off:boolean = false)=>{
    const socket = getSocket();
    if(!socket){
        console.log("Socket is not connected");
        return
    }
    // console.log(payload)
    if(off){
        // turn off listning the event
        socket.off("newConversation",payload);//  payload is the callback to off socket
    }
    else if(typeof payload == 'function'){
        socket.on("newConversation",payload); // payload as callback for this event
    }
    else{
        socket.emit("newConversation",payload);//sending payload as data
    }
}
export const getConversations = (payload:any,off:boolean = false)=>{
    const socket = getSocket();
    if(!socket){
        console.log("Socket is not connected");
        return
    }
    // console.log(payload)
    if(off){
        // turn off listning the event
        socket.off("getConversations",payload);//  payload is the callback to off socket
    }
    else if(typeof payload == 'function'){
        socket.on("getConversations",payload); // payload as callback for this event
    }
    else{
        socket.emit("getConversations",payload);//sending payload as data
    }
}
export const newMessage = (payload:any,off:boolean = false)=>{
    const socket = getSocket();
    if(!socket){
        console.log("Socket is not connected");
        return
    }
    // console.log(payload)
    if(off){
        // turn off listning the event
        socket.off("newMessage",payload);//  payload is the callback to off socket
    }
    else if(typeof payload == 'function'){
        socket.on("newMessage",payload); // payload as callback for this event
    }
    else{
        socket.emit("newMessage",payload);//sending payload as data
    }
}
export const getMessage = (payload:any,off:boolean = false)=>{
    const socket = getSocket();
    if(!socket){
        console.log("Socket is not connected");
        return
    }
    // console.log(payload)
    if(off){
        // turn off listning the event
        socket.off("getMessage",payload);//  payload is the callback to off socket
    }
    else if(typeof payload == 'function'){
        socket.on("getMessage",payload); // payload as callback for this event
    }
    else{
        socket.emit("getMessage",payload);//sending payload as data
    }
}

