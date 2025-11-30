// =====================================================
// COMPONENTE PRINCIPAL DO WIZARD DE PRODUTOS
// =====================================================

import React, { useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useProductWizard } from '../../hooks/product-wizard/useProductWizard';
import { useProductWizardAlert } from '../../hooks/useProductWizardAlert';
import { ProductWizardAlert } from '../ui/ProductWizardAlert';
import { StepNavigation } from './shared/StepNavigation';
import { StepHeader } from './shared/StepHeader';

// Importar passos do wizard
import { GenderStep } from './steps/GenderStep';
import { CategoryStep } from './steps/CategoryStep';
import { SubcategoryStep } from './steps/SubcategoryStep';
import { BasicInfoStep } from './steps/BasicInfoStep';
import { SizeStep } from './steps/SizeStep';
import { ColorStep } from './steps/ColorStep';
import { ImagesStep } from './steps/ImagesStep';
import { ExclusivityStep } from './steps/ExclusivityStep';
import { ShippingStep } from './steps/ShippingStep';
import { StockStep } from './steps/StockStep';
import { QualityStep } from './steps/QualityStep';
import { PreviewStep } from './steps/PreviewStep';

interface ProductWizardProps {
  onComplete?: (data: any) => void;
  onCancel?: () => void;
  onSaveDraft?: () => void;
  initialData?: any;
  productId?: string;
}

export default function ProductWizard({ 
  onComplete, 
  onCancel,
  onSaveDraft: onSaveDraftCallback,
  initialData,
  productId
}: ProductWizardProps) {
  const [isSavingDraft, setIsSavingDraft] = useState(false);
  
  const {
    state,
    updateData,
    nextStep,
    previousStep,
    canGoNext,
    canGoPrevious,
    getProgress,
    getCurrentStepTitle,
    getCurrentStepDescription,
    resetWizard,
    saveAsDraft,
    loadProductData,
  } = useProductWizard(initialData, productId);

  const {
    alertState,
    showConfirm,
    showSuccess,
    showError,
    hideAlert
  } = useProductWizardAlert();

  const handleCancel = () => {
    showConfirm(
      'Cancelar Cadastro',
      'Tem certeza que deseja cancelar o cadastro do produto? Todas as informações serão perdidas.',
      () => {
        resetWizard();
        onCancel?.();
      },
      'Sim, Cancelar',
      'Continuar Cadastro'
    );
  };

  const handleSaveDraft = async () => {
    setIsSavingDraft(true);
    try {
      await saveAsDraft();
      // Mostrar modal de sucesso antes de sair
      showSuccess(
        'Rascunho Salvo',
        'Seu produto foi salvo como rascunho. Você pode continuar o cadastro depois.',
        () => {
          // Chamar callback para sair da tela após salvar
          if (onSaveDraftCallback) {
            onSaveDraftCallback();
          }
        }
      );
    } catch (error) {
      console.error('Erro ao salvar rascunho:', error);
      showError(
        'Erro ao Salvar',
        'Não foi possível salvar o rascunho. Tente novamente.'
      );
      setIsSavingDraft(false);
    }
  };

  // Renderizar passo atual
  const renderCurrentStep = () => {
    // Verificação de segurança
    if (!state || !state.data) {
      return (
        <View className="flex-1 items-center justify-center p-4">
          <Text className="text-red-600">Erro: Estado do wizard não disponível</Text>
        </View>
      );
    }

    const stepProps = {
      data: state.data,
      onUpdate: updateData,
      onNext: nextStep,
      onPrevious: previousStep,
      errors: state.errors || {},
    };

    switch (state.currentStep) {
      case 1:
        return <GenderStep {...stepProps} />;
      case 2:
        return <CategoryStep {...stepProps} />;
      case 3:
        return <SubcategoryStep {...stepProps} />;
      case 4:
        return <BasicInfoStep {...stepProps} />;
      case 5:
        return <SizeStep {...stepProps} />;
      case 6:
        return <ColorStep {...stepProps} />;
      case 7:
        return <StockStep {...stepProps} />;
      case 8:
        return <ImagesStep {...stepProps} />;
      case 9:
        return <ExclusivityStep {...stepProps} />;
      case 10:
        return <ShippingStep {...stepProps} />;
      case 11:
        return <QualityStep {...stepProps} />;
      case 12:
        return <PreviewStep {...stepProps} />;
      default:
        return <GenderStep {...stepProps} />;
    }
  };


  // Lidar com conclusão
  const handleComplete = () => {
    onComplete?.(state.data);
  };

  return (
    <View className="flex-1 bg-background">
      {/* Header com progresso */}
      <StepHeader
        title={getCurrentStepTitle()}
        description={getCurrentStepDescription()}
        currentStep={state.currentStep}
        totalSteps={state.totalSteps}
        progress={getProgress()}
        onSaveDraft={handleSaveDraft}
        isSaving={isSavingDraft}
      />

      {/* Conteúdo do passo atual */}
      <View className="flex-1">
        {renderCurrentStep()}
      </View>

      {/* Navegação */}
      <StepNavigation
        currentStep={state.currentStep}
        totalSteps={state.totalSteps}
        onNext={nextStep}
        onPrevious={previousStep}
        onCancel={handleCancel}
        isNextDisabled={state.currentStep === 12 ? true : !canGoNext()}
        isPreviousDisabled={!canGoPrevious()}
      />

      {/* Alert Personalizado */}
      <ProductWizardAlert
        visible={alertState.visible}
        title={alertState.title}
        message={alertState.message}
        confirmText={alertState.confirmText}
        cancelText={alertState.cancelText}
        onConfirm={alertState.onConfirm}
        onCancel={alertState.onCancel}
        type={alertState.type}
      />
    </View>
  );
}
