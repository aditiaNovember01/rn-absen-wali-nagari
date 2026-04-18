export type RootStackParamList = {
  Login: undefined;
  MainTabs: undefined;
  CameraScreen: {
    type: 'check-in' | 'check-out';
  };
};

export type MainTabParamList = {
  Absen: undefined;
  Dinas: undefined;
  Rekap: undefined;
  Izin: undefined;
  Profil: undefined;
};
