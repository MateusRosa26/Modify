import React from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

export default function TermsAndConditions() {
  const handleAcceptTerms = () => {
    // TODO: Implementar lógica de aceite dos termos
    console.log('Termos aceitos');
  };

  const handleDeclineTerms = () => {
    // TODO: Implementar lógica de recusa dos termos
    console.log('Termos recusados');
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />
      
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>Termos e Condições</Text>
          <Text style={styles.subtitle}>Modify - Plataforma de E-commerce</Text>
        </View>

        <View style={styles.content}>
          <Text style={styles.sectionTitle}>1. Aceitação dos Termos</Text>
          <Text style={styles.text}>
            Ao utilizar a plataforma Modify, você concorda com estes termos e condições. 
            Se você não concorda com qualquer parte destes termos, não deve utilizar nossa plataforma.
          </Text>

          <Text style={styles.sectionTitle}>2. Coleta e Uso de Dados</Text>
          <Text style={styles.text}>
            <Text style={styles.bold}>2.1 Dados Coletados:</Text>{'\n'}
            • Informações de perfil (nome, email, telefone){'\n'}
            • Dados de navegação e uso da plataforma{'\n'}
            • Informações de transações e vendas{'\n'}
            • Dados de analytics e comportamento do usuário{'\n'}
            • Informações de dispositivos e localização{'\n\n'}

            <Text style={styles.bold}>2.2 Finalidade da Coleta:</Text>{'\n'}
            • Fornecer e melhorar nossos serviços{'\n'}
            • Personalizar sua experiência{'\n'}
            • Analisar performance e otimizar a plataforma{'\n'}
            • Cumprir obrigações legais{'\n'}
            • Prevenir fraudes e garantir segurança{'\n\n'}

            <Text style={styles.bold}>2.3 Base Legal (LGPD/GDPR):</Text>{'\n'}
            • Consentimento explícito do usuário{'\n'}
            • Execução de contrato{'\n'}
            • Interesse legítimo{'\n'}
            • Cumprimento de obrigação legal{'\n'}
          </Text>

          <Text style={styles.sectionTitle}>3. Seus Direitos</Text>
          <Text style={styles.text}>
            <Text style={styles.bold}>3.1 Direitos do Titular (LGPD):</Text>{'\n'}
            • Acesso aos seus dados{'\n'}
            • Correção de dados incorretos{'\n'}
            • Exclusão de dados desnecessários{'\n'}
            • Portabilidade dos dados{'\n'}
            • Revogação do consentimento{'\n'}
            • Informação sobre compartilhamento{'\n\n'}

            <Text style={styles.bold}>3.2 Como Exercer seus Direitos:</Text>{'\n'}
            • Entre em contato: privacidade@modify.com.br{'\n'}
            • Através do aplicativo: Configurações {'>'} Privacidade{'\n'}
            • Resposta em até 15 dias úteis{'\n'}
          </Text>

          <Text style={styles.sectionTitle}>4. Compartilhamento de Dados</Text>
          <Text style={styles.text}>
            <Text style={styles.bold}>4.1 Quando Compartilhamos:</Text>{'\n'}
            • Com prestadores de serviços essenciais{'\n'}
            • Para cumprir obrigações legais{'\n'}
            • Com seu consentimento explícito{'\n'}
            • Para proteger direitos e segurança{'\n\n'}

            <Text style={styles.bold}>4.2 Nunca Compartilhamos:</Text>{'\n'}
            • Dados pessoais com terceiros para marketing{'\n'}
            • Informações sem sua autorização{'\n'}
            • Dados com finalidade diferente da informada{'\n'}
          </Text>

          <Text style={styles.sectionTitle}>5. Segurança dos Dados</Text>
          <Text style={styles.text}>
            <Text style={styles.bold}>5.1 Medidas de Segurança:</Text>{'\n'}
            • Criptografia de dados sensíveis{'\n'}
            • Acesso restrito e controlado{'\n'}
            • Monitoramento de segurança 24/7{'\n'}
            • Backup seguro e regular{'\n'}
            • Treinamento de equipe{'\n\n'}

            <Text style={styles.bold}>5.2 Retenção de Dados:</Text>{'\n'}
            • Dados pessoais: enquanto necessário{'\n'}
            • Dados de analytics: 2 anos{'\n'}
            • Dados de transações: 5 anos{'\n'}
            • Exclusão automática após prazo{'\n'}
          </Text>

          <Text style={styles.sectionTitle}>6. Cookies e Tecnologias Similares</Text>
          <Text style={styles.text}>
            Utilizamos cookies e tecnologias similares para:{'\n'}
            • Melhorar funcionalidade da plataforma{'\n'}
            • Analisar uso e performance{'\n'}
            • Personalizar conteúdo{'\n'}
            • Garantir segurança{'\n\n'}

            Você pode gerenciar suas preferências nas configurações do aplicativo.
          </Text>

          <Text style={styles.sectionTitle}>7. Menores de Idade</Text>
          <Text style={styles.text}>
            Nossa plataforma não é destinada a menores de 18 anos. 
            Não coletamos intencionalmente dados de menores sem consentimento dos responsáveis.
          </Text>

          <Text style={styles.sectionTitle}>8. Alterações nos Termos</Text>
          <Text style={styles.text}>
            Podemos atualizar estes termos periodicamente. 
            Alterações significativas serão comunicadas com 30 dias de antecedência.
          </Text>

          <Text style={styles.sectionTitle}>9. Contato</Text>
          <Text style={styles.text}>
            <Text style={styles.bold}>Dados do Controlador:</Text>{'\n'}
            Modify Tecnologia Ltda{'\n'}
            CNPJ: 00.000.000/0001-00{'\n'}
            Email: privacidade@modify.com.br{'\n'}
            Telefone: (11) 99999-9999{'\n\n'}

            <Text style={styles.bold}>DPO (Data Protection Officer):</Text>{'\n'}
            Email: dpo@modify.com.br{'\n'}
            Telefone: (11) 99999-9998{'\n'}
          </Text>

          <Text style={styles.sectionTitle}>10. Lei Aplicável</Text>
          <Text style={styles.text}>
            Estes termos são regidos pela Lei Geral de Proteção de Dados (LGPD) 
            e demais legislações brasileiras aplicáveis.
          </Text>

          <View style={styles.consentSection}>
            <Text style={styles.consentTitle}>Consentimento para Coleta de Dados</Text>
            <Text style={styles.consentText}>
              Ao aceitar estes termos, você consente expressamente com a coleta, 
              processamento e uso dos seus dados pessoais conforme descrito acima, 
              incluindo dados de analytics e comportamento de uso da plataforma.
            </Text>
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity 
          style={[styles.button, styles.declineButton]} 
          onPress={handleDeclineTerms}
        >
          <Text style={styles.declineButtonText}>Não Aceito</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.button, styles.acceptButton]} 
          onPress={handleAcceptTerms}
        >
          <Text style={styles.acceptButtonText}>Aceito os Termos</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  scrollView: {
    flex: 1,
    paddingHorizontal: 20,
  },
  header: {
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1a1a1a',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#666666',
    textAlign: 'center',
    marginTop: 5,
  },
  content: {
    paddingBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginTop: 20,
    marginBottom: 10,
  },
  text: {
    fontSize: 14,
    lineHeight: 20,
    color: '#333333',
    marginBottom: 15,
  },
  bold: {
    fontWeight: 'bold',
  },
  consentSection: {
    backgroundColor: '#f8f9fa',
    padding: 15,
    borderRadius: 8,
    marginTop: 20,
    borderLeftWidth: 4,
    borderLeftColor: '#007bff',
  },
  consentTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginBottom: 10,
  },
  consentText: {
    fontSize: 14,
    lineHeight: 20,
    color: '#333333',
  },
  footer: {
    flexDirection: 'row',
    padding: 20,
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  button: {
    flex: 1,
    paddingVertical: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginHorizontal: 5,
  },
  declineButton: {
    backgroundColor: '#f8f9fa',
    borderWidth: 1,
    borderColor: '#dee2e6',
  },
  acceptButton: {
    backgroundColor: '#007bff',
  },
  declineButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6c757d',
  },
  acceptButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ffffff',
  },
});
