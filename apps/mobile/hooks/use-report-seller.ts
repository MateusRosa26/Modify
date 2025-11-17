import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuthSupabase } from './use-auth-supabase';

interface ReportPayload {
  sellerId: string;
  sellerName: string;
  reason: string;
  comments?: string;
}

export function useReportSeller() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { user } = useAuthSupabase();

  const submitReport = async (payload: ReportPayload) => {
    setIsSubmitting(true);
    try {
      if (!user) {
        throw new Error('Usuário não autenticado');
      }

      const { sellerId, sellerName, reason, comments } = payload;
      const reporterEmail = user.email || 'email_nao_disponivel@modifybr.com';
      const reporterId = user.id || 'id_nao_disponivel';

      // Determinar prioridade com base no motivo
      let priority = 'Baixa';
      if (['inappropriate_content', 'fake_products', 'scam', 'harassment'].includes(reason)) {
        priority = 'Alta';
      } else if (['copyright_infringement'].includes(reason)) {
        priority = 'Média';
      }

      const emailSubject = `[DENÚNCIA - ${priority}] Loja: ${sellerName} (${sellerId})`;
      const emailBodyHtml = `
        <div style="font-family: sans-serif; line-height: 1.6; color: #333;">
          <h2 style="color: #dc2626;">Nova Denúncia de Loja Recebida</h2>
          <p>Uma denúncia foi registrada para a loja:</p>
          <ul>
            <li><strong>Nome da Loja:</strong> ${sellerName}</li>
            <li><strong>ID da Loja:</strong> ${sellerId}</li>
            <li><strong>Motivo da Denúncia:</strong> ${reason.replace(/_/g, ' ').toUpperCase()}</li>
            <li><strong>Prioridade:</strong> <span style="color: ${priority === 'Alta' ? '#dc2626' : priority === 'Média' ? '#f59e0b' : '#10b981'}; font-weight: bold;">${priority}</span></li>
            ${comments ? `<li><strong>Comentários:</strong> ${comments}</li>` : ''}
          </ul>
          <h3 style="color: #333;">Dados do Denunciante:</h3>
          <ul>
            <li><strong>ID do Usuário:</strong> ${reporterId}</li>
            <li><strong>Email do Usuário:</strong> ${reporterEmail}</li>
            <li><strong>Data/Hora:</strong> ${new Date().toLocaleString('pt-BR')}</li>
          </ul>
          <h3 style="color: #333;">Ações Recomendadas:</h3>
          <ol>
            <li>Analisar o perfil da loja e os produtos.</li>
            <li>Entrar em contato com o vendedor, se necessário.</li>
            <li>Tomar as medidas cabíveis de acordo com as políticas da plataforma.</li>
          </ol>
          <p>Atenciosamente,</p>
          <p>Equipe Modify</p>
        </div>
      `;

      // Usar send-email-app que aceita formato direto (subject/html) ou template
      // Como use-report-seller envia HTML direto, vamos usar send-email (web) que aceita esse formato
      const { data, error } = await supabase.functions.invoke('send-email', {
        body: {
          to: 'contato@modifybr.com',
          subject: emailSubject,
          html: emailBodyHtml,
          // text será gerado automaticamente pela edge function
        },
      });

      if (error) {
        console.error('Erro ao enviar email de denúncia:', error);
        throw new Error('Erro ao enviar email de denúncia');
      }

      console.log('Email de denúncia enviado com sucesso:', data);
    } catch (err) {
      console.error('Erro ao submeter denúncia:', err);
      throw err;
    } finally {
      setIsSubmitting(false);
    }
  };

  return { submitReport, isSubmitting };
}
