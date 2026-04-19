export type RootStackParamList = {
  Login: undefined;
  MainTabs: undefined;
  CameraScreen: {
    type: 'check-in' | 'check-out';
  };
  EditProfile: undefined;
  ChangePassword: undefined;
  Notification: undefined;
};

export type MainTabParamList = {
  Absen: undefined;
  Dinas: undefined;
  Rekap: undefined;
  Izin: undefined;
  Profil: undefined;
};
