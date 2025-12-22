import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import React, { useEffect, useState } from "react";
import { colors, radius, spacingX, spacingY } from "@/constants/theme";
import { useLocalSearchParams, useRouter } from "expo-router";
import ScreenWrapper from "@/component/ScreenWrapper";
import Header from "@/component/Header";
import BackButton from "@/component/BackButton";
import Avatar from "@/component/Avatar";
import * as ImagePicker from "expo-image-picker";
import Input from "@/component/Input";
import Typo from "@/component/Typo";
import { useAuth } from "@/context/authContext";
import Button from "@/component/Button";
import { verticalScale } from "@/utilits/styling";
import { getContacts, newConversation } from "@/socket/socketEvent";
import { uploadFiletoCloudinary } from "@/services/ImageSerivce";

const NewConversationModel = () => {
  const { isGroup } = useLocalSearchParams();
  const isGroupMode = isGroup == "1";
  const router = useRouter();
  const [groupAvatar, setGroupAvatar] = useState<{ uri: string } | null>(null);
  const [groupName, setgroupName] = useState("");

  const [selectedParcipants, setselectedParcipants] = useState<string[]>([]);
  const { user: currentUser } = useAuth();

  const [isloading,setisloading] = useState(false);
  const [contacts,setcontacts]= useState([])
  const toggelPartcipants = (user: any) => {
    setselectedParcipants((prev: any) => {
      if (prev.includes(user.id)) {
        return prev.filter((id: string) => id != user.id);
      }
      return [...prev, user.id];
    });
  };


//   const contacts = [
//     {
//       id: "10",
//       name: "Benten",
//       avatar:
//         "https://i.pinimg.com/originals/1c/ee/d1/1ceed173d4e5b1bbe2cf2ffd3216dd44.jpg",
//     },
//     {
//       id: "13",
//       name: "Benten",
//       avatar:
//         "https://i.pinimg.com/originals/1c/ee/d1/1ceed173d4e5b1bbe2cf2ffd3216dd44.jpg",
//     },
//     {
//       id: "12",
//       name: "Benten",
//       avatar:
//         "https://i.pinimg.com/originals/1c/ee/d1/1ceed173d4e5b1bbe2cf2ffd3216dd44.jpg",
//     },
//     {
//       id: "11",
//       name: "Benten",
//       avatar:
//         "https://i.pinimg.com/originals/1c/ee/d1/1ceed173d4e5b1bbe2cf2ffd3216dd44.jpg",
//     },
//   ];
 
useEffect(()=>{
    getContacts(processGetContacts);
    newConversation(processnewConversation);
    getContacts(null);
    return ()=>{
        getContacts(processGetContacts,true)
            newConversation(processnewConversation,true);
    }
},[])
const processGetContacts =(res:any)=>{
    // console.log("got contacts",res);
     if(res.success){
        setcontacts(res.data)
    }
   
}
const processnewConversation =(res:any)=>{
    // console.log("hello")
    // console.log("processnewConversation result",res);
    setisloading(false)
    if(res.success){
        router.back();
        router.push({
            pathname:"/(main)/Conversation",
            params:{
                id:res.data._id,
                name:res.data.name,
                avatar:res.data.avatar,
                type:res.data.type,
                participants:JSON.stringify(res.data.participants)
            }
        })
    }
    else{
        console.log("Error fetching/creating conversations",res.msg);
        Alert.alert("Error",res.msg);
    }
   
}

  const createGroup=async()=>{
    // console.log(groupName)
        if(!groupName.trim() || !currentUser || selectedParcipants.length<2) return;

        setisloading(true);
        try {
            let avatar =null;
            if(groupAvatar){
                const uploadResult = await uploadFiletoCloudinary(
                    groupAvatar,"group-avatars"
                );
                if(uploadResult.success) avatar = uploadResult.data;

            }

            newConversation({
                type:'group',
                participants:[currentUser.id,...selectedParcipants],
                name:groupName,
                avatar
            })
        } catch (error:any) {
            console.log("Error creating group",error);
            Alert.alert("Error",error.message)
            
        }
  }

  const onSelectUser = (user: any) => {
    if (!currentUser) {
      Alert.alert("Authentication", "Please login to start a conversation");
      return;
    }
    if (isGroupMode) {
      toggelPartcipants(user);
    } else {
      // start new conversation
       newConversation({
         type:"direct",
         participants:[currentUser.id,user.id]
       })
    }
  };

const onPickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],

      aspect: [4, 3],
      quality: 0.5,
    });

    // console.log(result);
    if (!result.canceled) {
      setGroupAvatar(result.assets[0]);
    }
  };
  return (
    <ScreenWrapper isModal={true}>
      <View style={styles.container}>
        <Header
          title={isGroupMode ? "New Group" : "Select User"}
          leftIcon={<BackButton color={colors.black} />}
        />
        {isGroupMode && (
          <View style={styles.groupInfoContainer}>
            <View style={styles.avatarContainer}>
              <TouchableOpacity onPress={onPickImage}>
                <Avatar
                  uri={groupAvatar?.uri || null}
                  isGroup={true}
                  size={100}
                />
              </TouchableOpacity>
            </View>
            <View style={styles.groupNameContainer}>
              <Input
                placeholder="Group Name"
                value={groupName}
                onChangeText={setgroupName}
              ></Input>
            </View>
          </View>
        )}
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.contactList}
        >
          {contacts.map((user: any, index) => {
            const isSelected = selectedParcipants.includes(user.id);
            return (
              <TouchableOpacity
                key={index}
                style={[styles.contactRow,
                    isSelected && styles.selectedContext
                ]}
                onPress={() => onSelectUser(user)}
              >
                <Avatar size={45} uri={user.avatar} />
                <Typo fontWeight={"500"}>{user.name}</Typo>
                {isGroup && (
                  <View style={styles.selectionIndicator}>
                    <View
                      style={[styles.checkbox, isSelected && styles.checked]}
                    />
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </ScrollView>
        {
            isGroup && selectedParcipants.length>=2 &&(
                <View style={styles.createGroupBUtton}>
                    <Button
                    onPress={createGroup}
                    disabled={!groupName.trim()}
                     loading ={isloading}>
                        <Typo fontWeight={"bold"} size={17}>Create Group</Typo>
                     </Button>
                </View>
            )
        }
      </View>
    </ScreenWrapper>
  );
};

export default NewConversationModel;

const styles = StyleSheet.create({
  container: {
    marginHorizontal: spacingX._15,
    flex: 1,
  },
  groupInfoContainer: {
    alignItems: "center",
    marginTop: spacingY._10,
  },
  avatarContainer: {
    marginBottom: spacingY._10,
  },
  groupNameContainer: {
    width: "100%",
  },
  contactRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacingX._10,
    paddingVertical: spacingY._5,
  },
  selectedContext: {
    backgroundColor: colors.neutral100,
    borderRadius: radius._15,
  },
  contactList: {
    gap: spacingY._12,
    marginTop: spacingY._10,
    paddingTop: spacingY._10,
    paddingBottom: verticalScale(150),
  },
  selectionIndicator: {
    marginLeft: "auto",
    marginRight: spacingX._10,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: colors.primary,
  },
  checked: {
    backgroundColor: colors.primary,
  },
  createGroupBUtton: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: spacingX._15,
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.neutral200,
  },
});
