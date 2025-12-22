import { StyleSheet, Text, View } from 'react-native'
import React from 'react'
import ScreenWrapper from '../../component/ScreenWrapper'
import Typo from '../../component/Typo'
import { colors, spacingX, spacingY } from '@/constants/theme'
import { verticalScale } from '@/utilits/styling'
import Animated, { FadeIn } from 'react-native-reanimated'
import Button from '@/component/Button'
import { useRouter } from 'expo-router'
 

const welcome = () => {
   const router =  useRouter();
  return (
    <ScreenWrapper showPattern={true}  bgOpacity={0.5}>
       <View style={styles.container}>
        <View style={{alignItems:'center'}}>
           <Typo color={colors.white } size={43} fontWeight={'900'}>
              Bubbly
           </Typo>
        </View>
        <Animated.Image
         entering={FadeIn.duration(700).springify()}
         source={require('@/assets/images/welcome.png')}
         style={styles.welcomeImage}
         resizeMode={"contain"}
        />
        <View>
           <Typo color={colors.white} size={33} fontWeight={'600'} >
               Stay Connected
           </Typo>
           <Typo color={colors.white} size={33} fontWeight={'600'} >
              With Your Loved Ones
           </Typo>
           <Typo color={colors.white} size={33} fontWeight={'600'} >
              Anytime, Anywhere
           </Typo>
        </View>
        <Button  loading={false} style={{backgroundColor:colors.white}} onPress={()=> router.push('/(auth)/register')} >
          <Typo    size={23} fontWeight={'700'}>Get Started</Typo>
        </Button>

       </View>
    </ScreenWrapper>
  )
}

export default welcome

const styles = StyleSheet.create({

  container:{
    flex:1,
    justifyContent:'space-around',
    paddingHorizontal:spacingX._20,
    marginVertical:spacingY._10,
    
  },
   background:{
    flex:1,
    backgroundColor:colors.neutral900,
   },
   welcomeImage:{
    height:verticalScale(300),
    aspectRatio:1,
    alignSelf:'center',
   }
})