import React from 'react';
import { View, StyleProp, ViewStyle } from 'react-native';
import { SvgProps } from 'react-native-svg';

interface SvgIconProps {
  Svg: React.ComponentType<SvgProps>;
  width?: number;
  height?: number;
  color?: string;
  style?: StyleProp<ViewStyle>;
}

/**
 * Componente helper para renderizar ícones SVG
 * 
 * Funciona com SVG importado via react-native-svg-transformer
 * 
 * @example
 * import IconSvg from '../../../assets/Icons/Cadastro de Produto/Peca Unica.svg';
 * 
 * <SvgIcon
 *   Svg={IconSvg}
 *   width={64}
 *   height={64}
 *   color="#000000"
 * />
 */
const SvgIcon: React.FC<SvgIconProps> = ({ Svg, width = 24, height = 24, color, style }) => {
  // Validar se o componente SVG é válido antes de renderizar
  if (!Svg || typeof Svg !== 'function') {
    return null;
  }

  try {
    return (
      <View style={[{ width, height }, style]}>
        <Svg 
          width={width} 
          height={height} 
          {...(color && { fill: color })} 
        />
      </View>
    );
  } catch (error) {
    console.warn('Erro ao renderizar SVG:', error);
    return null;
  }
};

export default SvgIcon;
