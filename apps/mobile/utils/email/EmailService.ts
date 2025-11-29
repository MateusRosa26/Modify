/**
 * Sistema de Email Próprio - Modify
 * Serviço de envio de emails sem dependências externas
 */

export interface EmailData {
  to: string;
  template: string;
  data: {
    email: string;
    token?: string;
    fallbackCode?: string;
    [key: string]: any;
  };
}

export interface EmailTemplate {
  subject: string;
  html: string;
  text: string;
}

export class EmailService {
  private static instance: EmailService;
  
  private constructor() {}
  
  public static getInstance(): EmailService {
    if (!EmailService.instance) {
      EmailService.instance = new EmailService();
    }
    return EmailService.instance;
  }

  /**
   * Enviar email de verificação
   */
  async sendVerificationEmail(email: string, token: string, fallbackCode: string): Promise<boolean> {
    try {
      const emailData: EmailData = {
        to: email,
        template: 'verification',
        data: {
          email,
          token,
          fallbackCode
        }
      };

      return await this.sendEmail(emailData);
    } catch (error) {
      console.error('Erro ao enviar email de verificação:', error);
      return false;
    }
  }

  /**
   * Enviar email de recuperação de senha
   */
  async sendPasswordResetEmail(email: string, code: string): Promise<boolean> {
    try {
      const emailData: EmailData = {
        to: email,
        template: 'password_reset',
        data: {
          email,
          code
        }
      };

      return await this.sendEmail(emailData);
    } catch (error) {
      console.error('Erro ao enviar email de recuperação:', error);
      return false;
    }
  }

  /**
   * Enviar email de boas-vindas
   */
  async sendWelcomeEmail(email: string, name: string): Promise<boolean> {
    try {
      const emailData: EmailData = {
        to: email,
        template: 'welcome',
        data: {
          email,
          name
        }
      };

      return await this.sendEmail(emailData);
    } catch (error) {
      console.error('Erro ao enviar email de boas-vindas:', error);
      return false;
    }
  }

  /**
   * Enviar email de solicitação de plano do vendedor
   */
  async sendPlanRequestEmail(planData: {
    planName: string;
    planSlug: string;
    period: 'monthly' | 'yearly';
    price: string;
    sellerName: string;
    sellerEmail: string;
    sellerPhone: string;
  }): Promise<boolean> {
    try {
      const emailData: EmailData = {
        to: 'contato@modifybr.com',
        template: 'plan_request',
        data: {
          email: planData.sellerEmail,
          planName: planData.planName,
          planSlug: planData.planSlug,
          period: planData.period,
          price: planData.price,
          sellerName: planData.sellerName,
          sellerEmail: planData.sellerEmail,
          sellerPhone: planData.sellerPhone || 'Não informado',
        }
      };

      return await this.sendEmail(emailData);
    } catch (error) {
      console.error('Erro ao enviar email de solicitação de plano:', error);
      return false;
    }
  }

  /**
   * Enviar email de ticket de suporte
   */
  async sendSupportTicketEmail(ticketData: {
    ticketNumber: string;
    subject: string;
    category: string;
    priority: string;
    userName: string;
    userEmail: string;
    userType: string;
    description: string;
    orderId?: string;
  }): Promise<boolean> {
    try {
      // Validar e sanitizar campos obrigatórios
      // Se category parece ser um UUID (36 caracteres com hífens), usar 'Geral' como fallback
      let categoryName = ticketData.category || 'Geral';
      if (categoryName.length === 36 && categoryName.includes('-')) {
        console.warn('⚠️ Category parece ser um UUID, usando "Geral" como fallback');
        categoryName = 'Geral';
      }
      
      const sanitizedData: any = {
        ticketNumber: ticketData.ticketNumber || 'N/A',
        subject: ticketData.subject || 'Sem assunto',
        category: categoryName,
        priority: ticketData.priority || 'medium',
        userName: ticketData.userName || 'Usuário',
        userEmail: ticketData.userEmail || 'sem-email@modifybr.com',
        userType: ticketData.userType || 'Usuário',
        description: ticketData.description || 'Sem descrição'
      };
      
      // Só adicionar orderId se existir
      if (ticketData.orderId) {
        sanitizedData.orderId = ticketData.orderId;
      }
      
      console.log('📧 Dados sanitizados para email:', {
        ...sanitizedData,
        description: sanitizedData.description.substring(0, 50) + '...'
      });

      const emailData: EmailData = {
        to: 'contato@modifybr.com', // Email de destino para receber tickets
        template: 'support_ticket',
        data: sanitizedData
      };

      return await this.sendEmail(emailData);
    } catch (error) {
      console.error('Erro ao enviar email de ticket:', error);
      return false;
    }
  }

  /**
   * Enviar email genérico
   */
  async sendEmail(emailData: EmailData): Promise<boolean> {
    try {
      console.log('📧 EmailService.sendEmail - Iniciando envio...');
      console.log('📧 Dados do email:', {
        to: emailData.to,
        template: emailData.template,
        dataKeys: Object.keys(emailData.data)
      });
      
      // Usar o cliente Supabase existente
      const { supabase } = await import('../../lib/supabase');

      console.log('📧 Chamando Edge Function send-email-app...');
      console.log('📧 Payload completo:', JSON.stringify(emailData, null, 2));
      
      let data, error;
      try {
        const result = await supabase.functions.invoke('send-email-app', {
          body: emailData
        });
        data = result.data;
        error = result.error;
      } catch (invokeError: any) {
        console.error('❌ Erro ao invocar Edge Function:', invokeError);
        // Tentar extrair detalhes do erro
        if (invokeError?.context?.bodyUsed === false && invokeError?.context?._bodyBlob) {
          try {
            const errorText = await invokeError.context._bodyBlob.text();
            console.error('❌ Corpo do erro:', errorText);
            try {
              const errorJson = JSON.parse(errorText);
              console.error('❌ Erro JSON:', JSON.stringify(errorJson, null, 2));
            } catch {
              // Não é JSON, apenas texto
            }
          } catch (blobError) {
            console.error('❌ Erro ao ler corpo do erro:', blobError);
          }
        }
        return false;
      }

      console.log('📧 Resposta da Edge Function:', {
        data: data ? JSON.stringify(data, null, 2) : 'null',
        error: error ? JSON.stringify(error, null, 2) : null
      });

      if (error) {
        console.error('❌ Erro na Edge Function:', error);
        console.error('❌ Tipo do erro:', error?.constructor?.name);
        console.error('❌ Mensagem do erro:', error?.message);
        if (error?.context) {
          console.error('❌ Context do erro:', JSON.stringify(error.context, null, 2));
          // Tentar ler o corpo da resposta se disponível
          if (error.context._bodyBlob && !error.context.bodyUsed) {
            try {
              // Tentar diferentes métodos para ler o blob
              let errorText = null;
              if (typeof error.context._bodyBlob.text === 'function') {
                errorText = await error.context._bodyBlob.text();
              } else if (error.context._bodyBlob._data?.blobId) {
                // Tentar usar o fetch diretamente com a URL
                console.warn('⚠️ Tentando ler erro via fetch direto...');
              }
              if (errorText) {
                console.error('❌ Corpo da resposta de erro:', errorText);
                try {
                  const errorJson = JSON.parse(errorText);
                  console.error('❌ Detalhes do erro:', JSON.stringify(errorJson, null, 2));
                  if (errorJson.error) {
                    console.error('❌ Erro específico:', errorJson.error);
                  }
                  if (errorJson.details) {
                    console.error('❌ Detalhes do erro:', errorJson.details);
                  }
                } catch {
                  // Não é JSON
                }
              }
            } catch (readError) {
              console.error('❌ Erro ao ler corpo:', readError);
            }
          }
        }
        return false;
      }

      // Verificar se data é null ou undefined
      if (!data) {
        console.error('❌ Resposta da Edge Function é null ou undefined');
        return false;
      }

      const success = data?.success || false;
      console.log('📧 Resultado do envio:', success ? '✅ Sucesso' : '❌ Falhou');
      
      if (!success) {
        console.error('❌ Erro no envio do email');
        if (data?.error) {
          console.error('❌ Erro detalhado:', data.error);
        }
        if (data?.details) {
          console.error('❌ Detalhes:', data.details);
        }
      }

      return success;
    } catch (error) {
      console.error('❌ Erro ao enviar email:', error);
      console.error('❌ Stack:', error instanceof Error ? error.stack : 'N/A');
      return false;
    }
  }
}

export default EmailService;