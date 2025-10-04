import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MapView, { Marker } from 'react-native-maps';
import { 
  requestForegroundPermissionsAsync, 
  getCurrentPositionAsync, 
  watchPositionAsync, 
  LocationAccuracy 
} from 'expo-location';
import { ActivityIndicator } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';

export default function App() {
  const [location, setLocation] = useState(null);
  const [mensagemErro, setMensagemErro] = useState(null);

  async function obterLocalizacao() {
    try {
      const { status } = await requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setMensagemErro('Permissão para acessar localização foi negada');
        return;
      }

      const currentPosition = await getCurrentPositionAsync();
      setLocation(currentPosition);

    } catch (e) {
      setMensagemErro("Não foi possível obter sua localização.");
      console.error(e);
    }
  }

  useEffect(() => {
    obterLocalizacao();
  }, []);

  useEffect(() => {
    watchPositionAsync(
      {
        accuracy: LocationAccuracy.Highest,
        timeInterval: 1000,
        distanceInterval: 1,
      },
      (novaLocalizacao) => {
        setLocation(novaLocalizacao);
      }
    );
  }, []);

  if (mensagemErro) {
    return (
      <SafeAreaView style={styles.containerErro}>
        <MaterialIcons name="location-off" size={64} color='#575757ff' />
        <Text style={styles.textErro}>{mensagemErro}</Text>
      </SafeAreaView>
    );
  }

  if (!location) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator size={40} color="#3052b5ff" style={styles.carregar} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <MapView
        style={styles.map}
        showsUserLocation={true}
        initialRegion={{
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
          latitudeDelta: 0.005,
          longitudeDelta: 0.005,
        }}
      >
        <Marker
          coordinate={{
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
          }}
          title="Você está aqui"
          description="Sua localização atual"
        />
      </MapView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    width: Dimensions.get('window').width,
    height: Dimensions.get('window').height,
  },
  carregar: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  containerErro: {
    flex: 1,
    justifyContent: 'center', 
    alignItems: 'center',  
    paddingHorizontal: 20,
  },
  textErro: {
    textAlign: 'center',
    fontSize: 14,
    color: '#5f5f5f',
    marginTop: 10,
  },
});
