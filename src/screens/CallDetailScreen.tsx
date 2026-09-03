import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import {
  doc,
  getDoc,
  updateDoc,
} from 'firebase/firestore';

import { db, ALUNO_ID } from '../firebase/config';

type Chamado = {
  description: string;
  photoUri?: string | null;
  address?: string | null;
  status: string;
};

export default function CallDetailScreen({ route }: any) {
  const { chamadoId } = route.params;

  const [chamado, setChamado] = useState<Chamado | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function carregarChamado() {
      setLoading(true);

      try {
        const referencia = doc(
          db,
          'alunos',
          ALUNO_ID,
          'chamados',
          chamadoId
        );

        const snapshot = await getDoc(referencia);

        if (snapshot.exists()) {
          setChamado(snapshot.data() as Chamado);
        } else {
          Alert.alert(
            'Erro',
            'Chamado não encontrado.'
          );
        }
      } catch (error) {
        console.log(
          'Erro ao carregar chamado:',
          error
        );

        Alert.alert(
          'Erro',
          'Não foi possível carregar o chamado.'
        );
      } finally {
        setLoading(false);
      }
    }

    carregarChamado();
  }, [chamadoId]);

  async function mudarStatus(novoStatus: string) {
    if (!chamado) {
      return;
    }

    setSaving(true);

    try {
      const referencia = doc(
        db,
        'alunos',
        ALUNO_ID,
        'chamados',
        chamadoId
      );

      await updateDoc(referencia, {
        status: novoStatus,
      });

      setChamado({
        ...chamado,
        status: novoStatus,
      });
    } catch (error) {
      console.log(
        'Erro ao alterar status:',
        error
      );

      Alert.alert(
        'Erro',
        'Não foi possível alterar o status.'
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (!chamado) {
    return (
      <View style={styles.center}>
        <Text>Chamado não encontrado.</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
    >
      <Text style={styles.title}>
        Detalhes do Chamado
      </Text>

      <View style={styles.card}>
        <Text style={styles.label}>
          Descrição
        </Text>

        <Text style={styles.value}>
          {chamado.description}
        </Text>

        <Text style={styles.label}>
          Status
        </Text>

        <Text style={styles.status}>
          {chamado.status}
        </Text>

        {chamado.photoUri && (
          <>
            <Text style={styles.label}>
              Foto
            </Text>

            <Image
              source={{
                uri: chamado.photoUri,
              }}
              style={styles.photo}
            />
          </>
        )}

        {chamado.address && (
          <>
            <Text style={styles.label}>
              Localização
            </Text>

            <Text style={styles.value}>
              {chamado.address}
            </Text>
          </>
        )}
      </View>

      {chamado.status === 'aberto' && (
        <>
          <TouchableOpacity
            style={[
              styles.button,
              styles.startButton,
            ]}
            disabled={saving}
            onPress={() =>
              mudarStatus('atendendo')
            }
          >
            <Text style={styles.buttonText}>
              {saving
                ? 'Salvando...'
                : 'Iniciar Atendimento'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.button,
              styles.cancelButton,
            ]}
            disabled={saving}
            onPress={() =>
              mudarStatus('cancelado')
            }
          >
            <Text style={styles.buttonText}>
              Cancelar Chamado
            </Text>
          </TouchableOpacity>
        </>
      )}

      {chamado.status === 'atendendo' && (
        <TouchableOpacity
          style={[
            styles.button,
            styles.finishButton,
          ]}
          disabled={saving}
          onPress={() =>
            mudarStatus('concluido')
          }
        >
          <Text style={styles.buttonText}>
            {saving
              ? 'Salvando...'
              : 'Concluir Atendimento'}
          </Text>
        </TouchableOpacity>
      )}

      {chamado.status === 'concluido' && (
        <Text style={styles.finalText}>
          Atendimento concluído.
        </Text>
      )}

      {chamado.status === 'cancelado' && (
        <Text style={styles.finalText}>
          Chamado cancelado.
        </Text>
      )}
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

  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
  },

  card: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 18,
    borderWidth: 1,
    borderColor: '#e5e5e5',
  },

  label: {
    fontSize: 14,
    fontWeight: 'bold',
    marginTop: 14,
    marginBottom: 5,
    color: '#555',
  },

  value: {
    fontSize: 16,
    color: '#333',
  },

  status: {
    fontSize: 16,
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },

  photo: {
    width: '100%',
    height: 220,
    borderRadius: 8,
    marginTop: 5,
  },

  button: {
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 15,
  },

  startButton: {
    backgroundColor: '#1565c0',
  },

  finishButton: {
    backgroundColor: '#2e7d32',
  },

  cancelButton: {
    backgroundColor: '#d32f2f',
  },

  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
  },

  finalText: {
    marginTop: 20,
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
});