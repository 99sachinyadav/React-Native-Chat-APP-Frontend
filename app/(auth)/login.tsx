import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import React, { useRef, useState } from 'react'
import ScreenWrapper from '@/component/ScreenWrapper'
import Typo from '@/component/Typo'
import { colors, radius, spacingX, spacingY } from '@/constants/theme'
import BackButton from '@/component/BackButton'
import Input from '@/component/Input'
import * as Icons  from 'phosphor-react-native'
import { verticalScale } from '@/utilits/styling'
import { useRouter } from 'expo-router'
import Button from '@/component/Button'
import { useAuth } from '@/context/authContext'

const Login = () => {

    const {signIn}=useAuth();
    
    const emailRef = useRef("")
    const passwordRef = useRef("")
    const [isLoading, setisLoading] = useState(false)
    const router= useRouter();
    const handelSubmit = async()=>{
        if(!emailRef.current ||!passwordRef.current  ){
            Alert.alert('Login',"Please fill all the fields");
            return
        }
                try {
                    setisLoading(true);
                    // console.log("hello");
                    await signIn( emailRef.current,passwordRef.current);
                    // console.log("Hello2")
                    
                } catch (error:any) {
                    Alert.alert("Login Error",error.message)
                    console.log(error)
                }
                finally{
                    setisLoading(false)
                }
    }
  return (
     <KeyboardAvoidingView style={{flex:1}}
        behavior= {Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScreenWrapper  showPattern={true} >
             <View style={styles.header}>
                 <BackButton iconSize={28}/>
                 <Typo size={17} color={colors.white}>
                    Forgot Your Password? 
                 </Typo>
             </View>
              <View style={styles.content}>
                 <ScrollView contentContainerStyle={styles.form } showsVerticalScrollIndicator={false}>
                    <View style={{gap:spacingY._10, marginBottom:spacingY._15}}>
                        <Typo Size={28} fontWeight={"600"}>
                            Welcome Back
                        </Typo>
                        <Typo color={colors.neutral600}   fontWeight={"600"}>
                            Create an account to continue
                        </Typo>
                    </View>
                  
                    <Input
                    placeholder='Enter Your Email '
                    onChangeText={(value:string)=>emailRef.current=value}
                    icon={<Icons.AtIcon size={verticalScale(26)} color={colors.neutral600}/>}
                    />
                    <Input
                    placeholder='Enter Your Password '
                    secureTextEntry
                    onChangeText={(value:string)=>passwordRef.current=value}
                    icon={<Icons.LockIcon size={verticalScale(26)} color={colors.neutral600}/>}
                    />
                    <View style={{marginTop:spacingY._25,gap:spacingY._15}}>
                        <Button loading={isLoading} onPress={handelSubmit}>
                            <Typo fontWeight={'bold'} color={colors.black} size={20}>Login</Typo>
                        </Button>
                        <View style={styles.footer}>
                            <Typo>Don't have an account?</Typo>
                            <Pressable onPress={()=>router.push('/(auth)/register')}>
                                <Typo fontWeight={'bold'} color={colors.primaryDark}>
                                    Sign Up
                                </Typo>
                            </Pressable>
                        </View>
                    </View>
                 </ScrollView>
              </View>
        </ScreenWrapper>
     </KeyboardAvoidingView>
  )
}

export default Login

const styles = StyleSheet.create({
        container:{
        flex:1,
        justifyContent:'space-between',
        },
        header:{
            paddingHorizontal:spacingX._20,
            paddingTop:spacingY._15,
            paddingBottom:spacingY._25,
            flexDirection:'row',
            alignItems:'center',
            justifyContent:'space-between'
        },
        content:{
            flex:1,
            backgroundColor:colors.white,
            borderTopLeftRadius:radius._50,
            borderTopRightRadius:radius._50,
            borderCurve:'continuous',
            paddingHorizontal:spacingX._20,
            paddingTop:spacingY._20,
            
        },
        form:{
            gap:spacingY._15,
            marginTop:spacingY._10
        },
        footer:{
            flexDirection:'row',
            justifyContent:'center',
            alignItems:'center',
            gap:5,
  
        }
})