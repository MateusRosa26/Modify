// =====================================================
// EXPORTS ORGANIZADOS DO WIZARD DE PRODUTOS
// =====================================================

// Componente principal
export { default as ProductWizard } from './ProductWizard';

// Componentes compartilhados
export { StepHeader } from './shared/StepHeader';
export { StepNavigation } from './shared/StepNavigation';

// Passos do wizard
export { GenderStep } from './steps/GenderStep';
export { CategoryStep } from './steps/CategoryStep';
export { SubcategoryStep } from './steps/SubcategoryStep';
export { BasicInfoStep } from './steps/BasicInfoStep';
export { SizeStep } from './steps/SizeStep';
export { ColorStep } from './steps/ColorStep';
export { ImagesStep } from './steps/ImagesStep';
// TODO: Adicionar outros passos conforme implementados
// export { CategoryStep } from './steps/CategoryStep';
// export { SubcategoryStep } from './steps/SubcategoryStep';
// export { BasicInfoStep } from './steps/BasicInfoStep';
// export { SizeStep } from './steps/SizeStep';
// export { ColorStep } from './steps/ColorStep';
// export { InventoryStep } from './steps/InventoryStep';
// export { ExclusivityStep } from './steps/ExclusivityStep';
// export { QualityStep } from './steps/QualityStep';
// export { PreviewStep } from './steps/PreviewStep';
