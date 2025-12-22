import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import React, { useEffect, useState } from "react";
import ScreenWrapper from "@/component/ScreenWrapper";
import Typo from "@/component/Typo";
import { colors, radius, spacingX, spacingY } from "@/constants/theme";
import Button from "@/component/Button";
import { useAuth } from "@/context/authContext";
import { getConversations, newConversation, newMessage  } from "@/socket/socketEvent";
import { verticalScale } from "@/utilits/styling";
import * as Icons  from 'phosphor-react-native'
import { useRouter } from "expo-router";
import { ScrollView } from "react-native";
import ConversationItem from "@/component/ConversationItem";
import Loading from "@/component/Loading";
import { ConversationProps, ResponseProps } from "@/types";
 
const Home = () => {
  const { user: curentUser, signOut } = useAuth();
  const router = useRouter();
  const [selectedTab, setselectedTab] = useState(0);
  const [conversatins,setconversatins]=useState<ConversationProps[]>([]);
  useEffect(()=>{
    getConversations(processConversations);
    newConversation(newConversationhandler);
    newMessage(newMessagehandler);
    getConversations(null);


    return ()=>{
      getConversations(processConversations,true);
      newConversation(newConversationhandler,true)
       newMessage(newMessagehandler,true);
    }
  },[])
  const newMessagehandler=(res:ResponseProps)=>{
           if(res.sucess){
            let conversationId = res.data.conversationId;
            setconversatins((prev)=>{
              let updatedConversations =prev.map((item)=>{
                if(item._id== conversationId) item.lastMessage=res.data;
                return item;
              })
              return updatedConversations
            })
           }
  }

  const newConversationhandler = (res:ResponseProps)=>{
      // console.log("newConversation",res)
            if(res.success && res.data?.isNew){
               setconversatins((prev)=>[...prev,res.data])
            }
  }
  const processConversations =(res:ResponseProps)=>{
        // console.log('Got responce from conversationevent',res)
        setconversatins(res.data)
  }
  const handleLogout = async () => {
    await signOut();
  };
  const [loading,setloading] = useState(false);
  // const conversatins =[
  //    {name:"Alice",
  //     type:"direct",
  //     lastMessage:{
  //       senderName:"Alice",
  //       content:"Hey! Are we still on for tonight1",
  //       createdAt:"2025-08-22T18:45:002"
  //     }
  //    },
  //    {name:"Bob",
  //     type:"group",
  //     lastMessage:{
  //       senderName:"Alice",
  //       content:"Hey! Are we still on for tonight2",
  //       createdAt:"2025-08-22T17:45:002"
  //     }
  //    },
  //    {name:"Jack",
  //     type:"group",
  //     lastMessage:{
  //       senderName:"Alice",
  //       content:"Hey! Are we still on for tonight3",
  //       createdAt:"2025-08-22T13:45:002"
  //     }
  //    },
  //    {name:"Jhon",
  //     type:"group",
  //     lastMessage:{
  //       senderName:"Alice",
  //       content:"Hey! Are we still on for tonight4",
  //       createdAt:"2025-08-22T19:45:002"
  //     }
  //    }
  // ]
  let directConversation = conversatins
 .filter((item:ConversationProps)=> item.type =="direct")
 .sort((a:any,b:any)=>{
  const aDate = a?.lastMessage?.createdAt || a.createdAt;
  const bDate = b?.lastMessage?.createdAt || b.createdAt;
  return new Date(bDate).getTime() - new Date(aDate).getTime()
 })
  let groupConversation = conversatins
 .filter((item:ConversationProps)=> item.type =="group")
 .sort((a:any,b:any)=>{
  const aDate = a?.lastMessage?.createdAt || a.createdAt;
  const bDate = b?.lastMessage?.createdAt || b.createdAt;
  return new Date(bDate).getTime() - new Date(aDate).getTime()
 })
  return (
    <ScreenWrapper showPattern={true} bgOpacity={0.4}>
      <View style={styles.container}>
        <View style={styles.header}>
          <View style={{ flex: 1 }}>
            <Typo
              color={colors.neutral200}
              size={19}
              textProps={{ numberOfLines: 1 }}
            >
           
              Welcome back, {" "}
              <Typo size={20} color={colors.white} fontWeight={800}>{curentUser?.name}</Typo>
              {"   "}
              🌴
            </Typo>
          </View>
          <TouchableOpacity style={styles.settingIcon} onPress={()=>{router.push('/(main)/profileModel')}}>
            <Icons.GearSixIcon
            color={colors.white}
            weight="fill"
            size={verticalScale(22)}
            />
          </TouchableOpacity>
        </View>
        <View
        style={styles.content}
        >
          <ScrollView showsVerticalScrollIndicator={false}
           contentContainerStyle={{paddingVertical:spacingY._20}}
          >
            <View style={styles.navBar}>
                 <View style={styles.tabs}>

                   <TouchableOpacity  onPress={()=> setselectedTab(0)} style={[styles.tabStyle ,selectedTab==0 && styles.activeTabStyle]}>
                     <Typo>Direct Message</Typo>
                   </TouchableOpacity>
                   <TouchableOpacity  onPress={()=> setselectedTab(1)} style={[styles.tabStyle ,selectedTab==1 && styles.activeTabStyle]}>
                     <Typo>Groups</Typo>
                   </TouchableOpacity>
                 </View>
            </View>

            <View style={styles.conversationList}>
              {
                selectedTab == 0 && directConversation.map((item:ConversationProps,index)=>{
                  return (
                    <ConversationItem
                      item ={item}
                      key={index}
                      router={router}
                      showDivider={directConversation.length!= index+1}
                    />
                  )
                })
              }
                          {
                selectedTab == 1 && groupConversation.map((item:ConversationProps,index)=>{
                  return (
                    <ConversationItem
                      item ={item}
                      key={index}
                      router={router}
                      showDivider={groupConversation.length!= index+1}
                    />
                  )
                })
              }
            </View>
            {
              !loading && selectedTab == 0 && directConversation.length ==0 &&(
                <Typo style={{textAlign:'center'}}>
                  you don't have any message
                </Typo>
              )
            }
            {
              !loading && selectedTab == 1 && groupConversation.length ==0 &&(
                <Typo style={{textAlign:'center'}}>
                  you have't join any group yet
                </Typo>
              )
            }
            
           {loading && <Loading/>}
          </ScrollView>

        </View>
      </View>
      <Button style={styles.floatingButton}
      onPress={()=> router.push({
        pathname:'/(main)/NewConversationModel',
         params:{isGroup:selectedTab}
      })}
      >
        <Icons.PlusIcon
         color={colors.black}
        weight='bold'
        size={verticalScale(24)}
        />

      </Button>
    </ScreenWrapper>
  );
};

export default Home;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: spacingX._20,
    gap: spacingY._15,
    paddingTop: spacingY._15,
    paddingBottom: spacingY._20,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  content: {
    flex: 1,
    backgroundColor: colors.white,
    borderTopLeftRadius: radius._50,
    borderTopRightRadius: radius._50,
    borderCurve: "continuous",
    overflow: "hidden",
    paddingHorizontal: spacingX._20,
  },
  navBar: {
    flexDirection: "row",
    gap: spacingX._15,
    alignItems: "center",
    paddingHorizontal: spacingX._10,
  },
  tabs: {
    flexDirection: "row",
    gap: spacingX._10,
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  tabStyle: {
    paddingVertical: spacingY._10,
    paddingHorizontal: spacingX._20,
    borderRadius: radius.full,
    backgroundColor: colors.neutral100,
  },
  activeTabStyle: {
    backgroundColor: colors.primaryLight,
  },
  conversationList: {
    paddingVertical: spacingY._20,
  },

  settingIcon: {
    padding: spacingY._10,
    backgroundColor: colors.neutral700,
    borderRadius: radius.full,
  },

  floatingButton: {
    height: verticalScale(50),
    width: verticalScale(50),
    borderRadius: 100,
    position: "absolute",
    bottom: verticalScale(30),
    right: verticalScale(30),
  },
});
