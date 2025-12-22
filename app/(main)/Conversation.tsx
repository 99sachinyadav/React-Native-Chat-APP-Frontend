import {
    Alert,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import React, { useEffect, useState } from "react";
import ScreenWrapper from "@/component/ScreenWrapper";
import Typo from "@/component/Typo";
import { colors, radius, spacingX, spacingY } from "@/constants/theme";
import { useLocalSearchParams } from "expo-router";
import { useAuth } from "@/context/authContext";
import { scale, verticalScale } from "@/utilits/styling";
import Header from "@/component/Header";
import BackButton from "@/component/BackButton";
import Avatar from "@/component/Avatar";
import * as Icons from "phosphor-react-native";
import MessageItem from "@/component/MessageItem";
import Input from "@/component/Input";
import * as ImagePicker from "expo-image-picker";
import { Image } from "expo-image";
import Loading from "@/component/Loading";
import { uploadFiletoCloudinary } from "@/services/ImageSerivce";
import { getMessage, newMessage } from "@/socket/socketEvent";
import { MessageProps, ResponseProps } from "@/types";
const Conversation = () => {
  const [message, setmessage] = useState("");
  const [selectedFile, setselectedFile] = useState<{uri:string}|null>(null)
  const [messages, setmessages] = useState<MessageProps[]>([])
  const [loading, setloading] = useState(false)
//   const dummyMessage = [
//     {
//       id: "msg_0",
//       sender: {
//         id: "user_2",
//         name: "Jame smith",
//         avatar: null,
//       },
//       content: "that would be realy helpful",
//       createdAt: "10:42 Am",
//       isMe: true,
//     },
//     {
//       id: "msg_01",
//       sender: {
//         id: "user_4",
//         name: "Jame smith",
//         avatar: null,
//       },
//       content: "that would be realy helpful",
//       createdAt: "10:42 Am",
//       isMe: false,
//     },
//     {
//       id: "msg_02",
//       sender: {
//         id: "user_8",
//         name: "Jame smith",
//         avatar: null,
//       },
//       content: "that would be realy helpful",
//       createdAt: "10:42 Am",
//       isMe: true,
//     },
//     {
//       id: "msg_03",
//       sender: {
//         id: "user_6",
//         name: "Jame smith",
//         avatar: null,
//       },
//       content: "that would be realy helpful",
//       createdAt: "10:41 Am",
//       isMe: false,
//     },
//     {
//       id: "msg_04",
//       sender: {
//         id: "user_5",
//         name: "Jame smith",
//         avatar: null,
//       },
//       content: "that would be realy helpful",
//       createdAt: "10:43 Am",
//       isMe: true,
//     },
//     {
//       id: "msg_05",
//       sender: {
//         id: "user_3",
//         name: "Jame smith",
//         avatar: null,
//       },
//       content: "that would be realy helpful",
//       createdAt: "10:44 Am",
//       isMe: false,
//     },
//   ];


  const { user: currentUser } = useAuth();

  const {
    id: conversationId,
    name,
    participants: stringifiedParticipants,
    avatar,
    type,
  } = useLocalSearchParams();
  let conversationAvatar = avatar;
  const participants = JSON.parse(stringifiedParticipants as string);
  let isDirect = type == "direct";
  const otherParticipants = isDirect
    ? participants.find((p: any) => p._id != currentUser?.id)
    : null;
  if (isDirect && otherParticipants) {
    conversationAvatar = otherParticipants.avatar;
  }
  let conversationName = isDirect ? otherParticipants.name : name;

  const onPickFile=async()=>{
        let result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images', ],
       
            aspect: [4, 3],
            quality: 0.5,
          });
      
           
          if(!result.canceled){
             setselectedFile( result.assets[0]);
          }
  }

    useEffect(()=>{
    newMessage(newMessagehandler);
    getMessage(messagehandler)
    getMessage({conversationId})
    
    return ()=>{
        
        newMessage(newMessagehandler,true)
        getMessage(messagehandler,true)
    }
  },[])
  const newMessagehandler=(res:ResponseProps)=>{
        //   console.log("newMessagehandler data",res)
        setloading(false)
        if(res.sucess){
            if(res.data.conversationId==conversationId){
                setmessages((prev)=>[res.data as MessageProps, ...prev])
            }
        }
        else{
            Alert.alert("Error",res.msg);
        }
  }
  const messagehandler =(res: ResponseProps)=>{
    // console.log("hello")
    // console.log(res.data)
    // console.log(res.success)
     if(res.success) setmessages(res.data)
        // console.log(messages)
  } 
 
  const onSend=async()=>{
    if(!message.trim() && !selectedFile) return;
    if(!currentUser) return
    setloading(true);

    try {
        let attachment=null;
        if(selectedFile){
            const uploadResult = await uploadFiletoCloudinary(
                selectedFile,
                "message-attachments"
            )
            if(uploadResult.success){
                attachment=uploadResult.data;
                
            }
            else{
                setloading(false)
                 Alert.alert("Error","Could not send the message!");
            }
        }
        // console.log("attachment",attachment)
        newMessage({
            conversationId,
            sender:{
                id:currentUser?.id,
                name:currentUser.name,
                avatar:currentUser.avatar
            },
            content:message.trim(),
            attachment
        })
        setmessage("")
        setselectedFile(null)
        
    } catch (error) {
        console.log("Error sending Message",error);
        Alert.alert("Error","Failed to send Message");
    }
    finally{
        setloading(false);
    }

  }
  return (
    <ScreenWrapper showPattern={true} bgOpacity={0.5}>
      <KeyboardAvoidingView
        behavior={Platform.OS == "ios" ? "padding" : "height"}
        style={styles.container}
      >
        <Header
          style={styles.header}
          leftIcon={
            <View style={styles.headerleft}>
              <BackButton />
              <Avatar
                size={40}
                uri={conversationAvatar as string}
                isGroup={type == "group"}
              />
              <Typo color={colors.white} size={22} fontWeight={"500"}>
                {conversationName}
              </Typo>
            </View>
          }
          rightIcon={
            <TouchableOpacity style={{marginBottom:verticalScale(7)}}>
              <Icons.DotsThreeOutlineVerticalIcon
                weight="fill"
                color={colors.white}
                
              />
            </TouchableOpacity>
          }
        />
        {/* messages */}
        <View style={styles.content}>
          <FlatList
            data={messages}
            inverted={true}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.messageContent}
            renderItem={({ item }) => (
              <MessageItem item={item} isDirect={isDirect} />
            )}
            keyExtractor={(item) => item.id}
          />

          <View style={styles.footer}>
            <Input
              value={message}
              onChangeText={setmessage}
              containerStyle={{
                paddingLeft: spacingX._10,
                paddingRight: scale(65),
                borderWidth: 0,
              }}
              placeholder="Type message"
              icon={
                <TouchableOpacity style={styles.inputIcon} onPress={onPickFile}>
                  <Icons.PlusIcon
                    color={colors.black}
                    weight="bold"
                    size={verticalScale(22)}
                  />
                  {selectedFile && selectedFile.uri &&(
                    <Image
                    source={selectedFile.uri}
                    style={styles.selectedFile}/>
                  )}
                </TouchableOpacity>
              }
            />
            <View style={styles.inputRightIcon}>
                <TouchableOpacity style={styles.inputIcon} onPress={onSend}>
                    {
                        loading?(
                            <Loading size="small" color={colors.black}/>
                        ):( <Icons.PaperPlaneTiltIcon
                    color={colors.black}
                    weight="fill"
                    size={verticalScale(22)}/>)
                    }
                   
                </TouchableOpacity>
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </ScreenWrapper>
  );
};

export default Conversation;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: spacingX._15,
    paddingTop: spacingY._10,
    paddingBottom: spacingY._15,
  },
  headerleft: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacingX._12,
  },
  selectedFile: {
    position:'absolute',
    height: verticalScale(38),
    width: verticalScale(38),
    borderRadius: radius.full,
    alignSelf: "center",
  },
  inputRightIcon: {
    position: "absolute",
    right: scale(10),
    top: verticalScale(15),
    paddingLeft: spacingX._12,
    borderLeftWidth: 1.5,
    borderLeftColor: colors.neutral300,
  },
  content: {
    flex: 1,
    backgroundColor: colors.white,
    borderTopLeftRadius: radius._50,
    borderTopRightRadius: radius._50,
    borderCurve: "continuous",
    overflow: "hidden",
    paddingHorizontal: spacingX._15,
  },
  inputIcon: {
    backgroundColor: colors.primary,
    borderRadius: radius.full,
    padding: 8,
  },

  footer: {
    paddingTop: spacingY._7,
    paddingBottom: verticalScale(22),
  },
  messagesContainer: {
    flex: 1,
  },
  messageContent: {
    paddingTop: spacingY._20,
    paddingBottom: spacingY._10,
    gap: spacingY._12,
  },
  plusIcon: {
    backgroundColor: colors.primary,
    borderRadius: radius.full,
    padding: 8,
  },
});
