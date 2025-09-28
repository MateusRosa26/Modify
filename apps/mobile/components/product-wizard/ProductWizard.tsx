// =====================================================
// COMPONENTE PRINCIPAL DO WIZARD DE PRODUTOS
// =====================================================

import React from 'react';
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

interface ProductWizardProps {
  onComplete?: (data: any) => void;
  onCancel?: () => void;
  initialData?: any;
}

export default function ProductWizard({ 
  onComplete, 
  onCancel,
  initialData 
}: ProductWizardProps) {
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
  } = useProductWizard();

  const {
    alertState,
    showConfirm,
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
        return <ImagesStep {...stepProps} />;
      case 8:
        return <ExclusivityStep {...stepProps} />;
      case 9:
        return <ShippingStep {...stepProps} />;
      case 10:
        return <StockStep {...stepProps} />;
      case 11:
        return <QualityStep {...stepProps} />;
      case 12:
        return (
          <View className="flex-1 items-center justify-center p-4">
            <Text className="text-xl font-bold text-gray-900 mb-2">
              Passo {state.currentStep} - Preview
            </Text>
            <Text className="text-gray-600 text-center mb-4">
              Este passo será implementado em breve.
            </Text>
            <Text className="text-sm text-gray-500 text-center">
              Passo {state.currentStep} de 12
            </Text>
          </View>
        );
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
