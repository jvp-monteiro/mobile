import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation';
import { errorMessage, withTimeout } from '../utils/errors';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { preparePhoto } from '../utils/photos';
import React, { useRef, useState } from 'react';
import {
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';

import {
  addDoc,
  collection,
  serverTimestamp,
} from 'firebase/firestore';

import { ALUNO_ID, db } from '../firebase/config';

export default function NewCallScreen({ navigation }: NativeStackScreenProps<RootStackParamList, 'NewCall'>) {
  const insets = useSafeAreaInsets();
  const [description, setDescription] = useState('');
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [address, setAddress] = useState<string | null>(null);
  const [loadingLocation, setLoadingLocation] = useState(false);
  const [saving, setSaving] = useState(false);
  const [picking, setPicking] = useState(false);
  const savingRef = useRef(false);
  const pickingRef = useRef(false);
  const locationRef = useRef(false);

  async function pickPhoto(camera: boolean) {
    if (pickingRef.current || savingRef.current) return;
    pickingRef.current = true;
    setPicking(true);
    try {
      if (camera) {
        const permission = await ImagePicker.requestCameraPermissionsAsync();
        if (!permission.granted) {
          Alert.alert('Permissão negada', 'Autorize a câmera nas configurações do celular.');
          return;
        }
      }
      const options: ImagePicker.ImagePickerOptions = {
        mediaTypes: ['images'], allowsEditing: true, aspect: [4, 3], quality: 0.7,
      };
      const result = camera ? await ImagePicker.launchCameraAsync(options)
        : await ImagePicker.launchImageLibraryAsync(options);
      if (!result.canceled && result.assets[0]) {
        setPhotoUri(await preparePhoto(result.assets[0].uri));
      }
    } catch (error) {
      Alert.alert('Não foi possível anexar a foto', errorMessage(error));
    } finally {
      pickingRef.current = false;
      setPicking(false);
    }
  }

  // Obter localização atual
  async function handleGetLocation() {
    if (locationRef.current || savingRef.current) return;
    locationRef.current = true;
    setLoadingLocation(true);
    try {
      const permission = await Location.requestForegroundPermissionsAsync();
      if (!permission.granted) {
        Alert.alert('Permissão negada', 'Autorize a localização nas configurações do celular.');
        return;
      }
      const gpsAtivo =
        await Location.hasServicesEnabledAsync();

      if (!gpsAtivo) {
        Alert.alert(
          'GPS desligado',
          'Ative a localização do aparelho e tente novamente.'
        );
        return;
      }

      const position =
        await withTimeout(Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        }));

      const coordinates = `${position.coords.latitude.toFixed(6)}, ${position.coords.longitude.toFixed(6)}`;
      setAddress(coordinates);
      try {
        const [local] = await withTimeout(Location.reverseGeocodeAsync(position.coords), 10000);
        if (local) {
          setAddress([local.street, local.streetNumber, local.city ?? local.subregion, local.region]
            .filter(Boolean).join(', ') || coordinates);
        }
      } catch {
        // As coordenadas continuam disponíveis quando a busca de endereço falha.
      }
    } catch (error) {
      Alert.alert(
        'Erro',
        'Não foi possível obter a localização. Tente novamente.'
      );
    } finally {
      locationRef.current = false;
      setLoadingLocation(false);
    }
  }

  // Criar chamado no Firebase
  async function handleCreateCall() {
    if (savingRef.current || pickingRef.current || locationRef.current) return;
    const text = description.trim();
    if (!text) {
      Alert.alert('Descrição obrigatória', 'Descreva o problema antes de salvar.');
      return;
    }
    savingRef.current = true;
    setSaving(true);

    try {
      await addDoc(
        collection(
          db,
          'alunos',
          ALUNO_ID,
          'chamados'
        ),
        {
          description: text,
          photoUri,
          address,
          status: 'aberto',
          criadoEm: serverTimestamp(),
        }
      );

      Alert.alert(
        'Sucesso',
        'Chamado registrado!'
      );

      setDescription('');
      setPhotoUri(null);
      setAddress(null);

      // Retorna para a lista de chamados
      navigation.goBack();
    } catch (error) {
      Alert.alert(
        'Erro',
        errorMessage(error)
      );
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  }

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[styles.content, { paddingBottom: 40 + insets.bottom }]}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.title}>
        Novo Chamado
      </Text>

      <Text style={styles.label}>
        Descrição do problema
      </Text>

      <TextInput
        style={styles.input}
        placeholder="Ex.: Notebook não liga..."
        value={description}
        onChangeText={setDescription}
        editable={!saving}
        maxLength={5000}
        multiline
      />

      <Text style={styles.label}>
        Foto do equipamento
      </Text>

      {photoUri ? (
        <View>
          <Image
            source={{ uri: photoUri }}
            style={styles.photo}
          />

          <TouchableOpacity
            disabled={saving || picking}
            onPress={() => setPhotoUri(null)}
            style={styles.removeButton}
          >
            <Text style={styles.removeButtonText}>
              Remover foto
            </Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.placeholder}>
          <Text style={styles.placeholderText}>
            Nenhuma foto anexada
          </Text>
        </View>
      )}

      <Text style={styles.label}>
        Localização do chamado
      </Text>

      {loadingLocation ? (
        <Text style={styles.placeholderText}>
          Buscando localização...
        </Text>
      ) : address ? (
        <Text style={styles.addressText}>
          {address}
        </Text>
      ) : (
        <Text style={styles.placeholderText}>
          Nenhuma localização registrada
        </Text>
      )}

      <TouchableOpacity
        style={[
          styles.button,
          styles.locationButton,
        ]}
        onPress={handleGetLocation}
        disabled={loadingLocation || saving}
      >
        <Text style={styles.buttonText}>
          {loadingLocation
            ? 'Buscando...'
            : 'Registrar localização'}
        </Text>
      </TouchableOpacity>

      <View style={styles.buttonRow}>
        <TouchableOpacity
          style={[
            styles.button,
            styles.cameraButton,
          ]}
          onPress={() => pickPhoto(true)}
          disabled={picking || saving}
        >
          <Text style={styles.buttonText}>
            Câmera
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.button,
            styles.galleryButton,
          ]}
          onPress={() => pickPhoto(false)}
          disabled={picking || saving}
        >
          <Text style={styles.buttonText}>
            Galeria
          </Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        style={[
          styles.button,
          styles.confirmButton,
          (!description.trim() || saving || picking || loadingLocation) &&
            styles.disabledButton,
        ]}
        disabled={!description.trim() || saving || picking || loadingLocation}
        onPress={handleCreateCall}
      >
        <Text style={styles.buttonText}>
          {saving
            ? 'Salvando...'
            : 'Criar Chamado'}
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },

  content: {
    padding: 20,
    paddingBottom: 40,
  },

  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
  },

  label: {
    fontSize: 14,
    fontWeight: '600',
    marginTop: 16,
    marginBottom: 8,
  },

  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    backgroundColor: '#fff',
    padding: 12,
    minHeight: 80,
    textAlignVertical: 'top',
  },

  placeholder: {
    height: 160,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ccc',
    borderStyle: 'dashed',
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },

  placeholderText: {
    color: '#999',
  },

  photo: {
    width: '100%',
    height: 200,
    borderRadius: 8,
  },

  removeButton: {
    marginTop: 8,
    alignItems: 'center',
  },

  removeButtonText: {
    color: '#d32f2f',
    fontWeight: 'bold',
  },

  buttonRow: {
    flexDirection: 'row',
    marginTop: 16,
    gap: 10,
  },

  button: {
    borderRadius: 8,
    padding: 14,
    alignItems: 'center',
  },

  cameraButton: {
    flex: 1,
    backgroundColor: '#1565c0',
  },

  galleryButton: {
    flex: 1,
    backgroundColor: '#6a1b9a',
  },

  confirmButton: {
    backgroundColor: '#2e7d32',
    marginTop: 20,
  },

  disabledButton: {
    backgroundColor: '#a5d6a7',
  },

  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
  },

  addressText: {
    fontSize: 14,
    color: '#333',
    marginBottom: 8,
  },

  locationButton: {
    backgroundColor: '#00695c',
    marginBottom: 16,
  },
});