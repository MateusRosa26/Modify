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
 * IMPORTANTE: Para sobrescrever cores hardcoded nos SVGs, usamos React.cloneElement
 * que força a aplicação das props, sobrescrevendo valores hardcoded no SVG original.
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
    // Preparar props para o SVG
    // Com react-native-svg-transformer, quando os SVGs usam fill="currentColor",
    // precisamos definir a cor no elemento SVG ou usar fill diretamente
    const svgProps: any = {
      width,
      height,
    };

    // Se temos uma cor, aplicar via fill e stroke
    // Para SVGs com fill="currentColor", precisamos definir a cor no SVG
    if (color) {
      svgProps.fill = color;
      svgProps.stroke = color;
      // Também definir color para que currentColor funcione
      svgProps.color = color;
    }

    return (
      <View style={[{ width, height }, style]}>
        <Svg {...svgProps} />
      </View>
    );
  } catch (error) {
    console.warn('Erro ao renderizar SVG:', error);
    return null;
  }
};

export default SvgIcon;
