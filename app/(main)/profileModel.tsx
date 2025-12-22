import {
    Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useEffect, useState } from "react";
import { colors, spacingX, spacingY } from "@/constants/theme";
import { scale, verticalScale } from "@/utilits/styling";
import ScreenWrapper from "@/component/ScreenWrapper";
import Header from "@/component/Header";
import BackButton from "@/component/BackButton";
import Avatar from "@/component/Avatar";
import * as Icons from "phosphor-react-native";
import Typo from "@/component/Typo";
import Input from "@/component/Input";
import { useAuth } from "@/context/authContext";
import { UserDataProps } from "@/types";
import Button from "@/component/Button";
import { useRouter } from "expo-router";
import { updateProfile } from "@/socket/socketEvent";
import * as ImagePicker from "expo-image-picker";
import { uploadFiletoCloudinary } from "@/services/ImageSerivce";
 

const profileModel = () => {
  const { user ,signOut,updateToken} = useAuth();
  const router = useRouter();
  const [userData, setuserData] = useState<UserDataProps>({
    name: "",
    email: "",
    avatar: "",
  });
  const [loading, setloading] = useState(false);
  useEffect(() => {
     updateProfile(processUpdateProfile);
     return ()=>{
        updateProfile(processUpdateProfile,true)
     }
  }, []);
  const processUpdateProfile = (res:any)=>{
    // console.log('go res:', res)
    setloading(false);

    if(res.sucess){
        updateToken(res.data.token);
       router.back();
    }
    else{
       Alert.alert("User",res.msg) ;
    }
  }
  useEffect(() => {
    setuserData({
      name: user?.name || "",
      email: user?.email || "",
      avatar: user?.avatar,
    });
  }, [user]);
  const actuallogout= async()=>{
   router.back();
   await signOut();
  }
const logouthandel = () => {
  Alert.alert(
    "Logout",
    "Are you sure you want to logout?",
    [
      {
        text: "Cancel",
        onPress: () => console.log("cancel logout"),
        style: "cancel",
      },
      {
        text: "Logout",
        onPress: () => actuallogout(),
        style: "destructive",
      },
    ]
  );
};
  const submithandel = async() => {
    let {name,avatar} =userData;
    if(!name.trim()){
        Alert.alert("User","Please enter your name");
        return ;
    }
    let data ={
        name,
        avatar
    }
    // console.log("hello")
    // console.log('data',data)
    if(avatar && avatar?.uri){
         setloading(true);
         const res = await uploadFiletoCloudinary(avatar,"profiles");
        //  console.log("result",res)
         if(res.success){
             data.avatar =res.data;
         }
         else{
            Alert.alert("User",res.msg);
            setloading(false);
            return
         }
    }
    updateProfile(data)
  };

  const onImagepick = async()=>{
      let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images', ],
 
      aspect: [4, 3],
      quality: 0.5,
    });

    console.log(result);
    if(!result.canceled){
       setuserData({...userData, avatar: result.assets[0]});
    }

  }
  return (
    <ScreenWrapper isModal={true}>
      <View style={styles.container}>
        <Header
          title={"Update Profile"}
          leftIcon={
            Platform.OS == "android" && <BackButton color={colors.black} />
          }
          style={{ marginVertical: spacingY._15 }}
        />

        {/* form */}
        <ScrollView contentContainerStyle={styles.form}>
          <View style={styles.avatarContainer}>
            <Avatar uri={userData.avatar} size={170} />
            <TouchableOpacity style={styles.editIcon}  onPress={onImagepick}>
              <Icons.PencilIcon
                size={verticalScale(20)}
                color={colors.neutral800}
               
              />
            </TouchableOpacity>
          </View>
          <View style={{ gap: spacingY._20 }}>
            <View style={styles.inputContainer}>
              <Typo style={{ paddingLeft: spacingX._10 }}> Name</Typo>

              <Input
                value={userData.name}
                containerStyle={{
                  borderColor: colors.neutral350,
                  paddingLeft: spacingX._20,
                  // backgroundColor:colors.neutral300
                }}
                //   editable={false}
                onChangeText={(value) =>
                  setuserData({ ...userData, name: value })
                }
              />
            </View>
            <View style={styles.inputContainer}>
              <Typo style={{ paddingLeft: spacingX._10 }}> Email</Typo>

              <Input
                value={userData.email}
                containerStyle={{
                  borderColor: colors.neutral350,
                  paddingLeft: spacingX._20,
                  backgroundColor: colors.neutral300,
                }}
                editable={false}
                onChangeText={(value) =>
                  setuserData({ ...userData, email: value })
                }
              />
            </View>
          </View>
        </ScrollView>
      </View>
      <View style={styles.footer}>
        {!loading && (
          <Button
          onPress={logouthandel}
            style={{
              backgroundColor: colors.rose,
              height: verticalScale(56),
              width: verticalScale(56),
            }}
          >
            <Icons.SignOutIcon
              size={verticalScale(30)}
              color={colors.white}
              weight="bold"
            />
          </Button>
        )}

        <Button style={{ flex: 1 }} onPress={submithandel} loading={loading}>
          <Typo color={colors.black} fontWeight={"700"}>
            Update
          </Typo>
        </Button>
      </View>
    </ScreenWrapper>
  );
};

export default profileModel;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "space-between",
    paddingHorizontal: spacingY._20,
  },
  footer: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center",
    paddingHorizontal: spacingX._20,
    gap: scale(12),
    paddingTop: spacingY._15,
    borderTopColor: colors.neutral200,
    marginBottom: spacingY._10,
    borderTopWidth: 1,
  },
  form: {
    gap: spacingY._30,
    marginTop: spacingY._15,
  },

  avatarContainer: {
    position: "relative",
    alignSelf: "center",
  },
  avatar: {
    alignSelf: "center",
    backgroundColor: colors.neutral300,
    height: verticalScale(135),
    width: verticalScale(135),
    borderRadius: 200,
    borderWidth: 1,
    borderColor: colors.neutral500,
  },
  editIcon: {
    position: "absolute",
    bottom: spacingY._5,
    right: spacingY._7,
    borderRadius: 100,
    backgroundColor: colors.neutral100,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.25,
    shadowRadius: 0,
    elevation: 4,
    padding: spacingY._7,
  },
  inputContainer: {
    gap: spacingY._7,
  },
});
