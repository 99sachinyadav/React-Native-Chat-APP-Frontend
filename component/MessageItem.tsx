import { StyleSheet, Text, View } from 'react-native'
import React from 'react'
import { verticalScale } from '@/utilits/styling'
import { colors, radius, spacingX, spacingY } from '@/constants/theme'
import { MessageProps } from '@/types'
import { useAuth } from '@/context/authContext'
import Avatar from './Avatar'
import Typo from './Typo'
import moment from 'moment'
import { Image } from 'expo-image'
const MessageItem = ({
    item,isDirect
}:{item:MessageProps,isDirect:boolean}) => {
    const{user:currentUser} = useAuth();
    const isMe=currentUser?.id==item?.sender?.id;
    // console.log("message item",item)
    const formattedDate = moment(item.createdAt).isSame(moment(),"day")?
          moment(item.createdAt).format("h:mm A"):
          moment(item.createdAt).format("MMM D h:mm A");
        //   console.log(item.attachment)
  return (
    <View
     style={[
        styles.messageContaier,
        isMe? styles.myMessage:styles.theirMessage,
     ]}
    >
        {!isMe && !isDirect && (
            <Avatar size={30} uri ={item?.sender?.avatar} style={styles.messageAvatar} />
        )}
      <View
      style={[
        styles.messageBubble,isMe? styles.myBubble:styles.theirBubble
      ]}>
        {
            !isMe && isDirect &&(
                <Typo color={colors.neutral900} fontWeight={600} size={13}>
            {item.sender.name}
        </Typo>
            )
        }
        { 
        item.attachment &&(
            <Image
            source={item.attachment}
            contentFit="cover"
            style={styles.attachment}
            transition={100}/>
        )}
        {
            item.content && <Typo size={15}>{item.content}</Typo>
        }
        <Typo 
        style={{alignSelf:"flex-end"}}
        size={11}
        fontWeight={"500"}
         color={colors.neutral600}
         >
            {formattedDate}
         </Typo>
      </View>
    </View>
  )
}

export default MessageItem

const styles = StyleSheet.create({
    messageContaier:{
        flexDirection:"row",
        gap:spacingX._7,
        maxWidth:"80%",
    },
    theirMessage:{
        alignSelf:"flex-start",

    },
    myMessage:{
        alignSelf:"flex-end",

    },
    attachment:{
        height:verticalScale(200),
        width:verticalScale(200),
        borderRadius: radius._10,
    },
    messageAvatar:{
        alignSelf:"flex-end",
    },
    messageBubble:{
        padding:spacingX._10,
        borderRadius:radius._15,
        gap:spacingY._5
    },
    myBubble:{
        backgroundColor:colors.myBubble,
    },
    theirBubble:{
           backgroundColor:colors.otherBubble,
    }
})