'use client';

import { Button } from "@modify/ui";
import Link from "next/link";

export default function WelcomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-neutral-100 to-neutral-200 flex flex-col">
      {/* Header - Mobile first */}
      <div className="flex-1 flex flex-col justify-center items-center px-6 py-8 sm:px-8 lg:px-12">
        
        {/* Logo/Brand */}
        <div className="text-center mb-8 sm:mb-12">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-primary-500 mb-4">
            Modify
          </h1>
          <p className="text-lg sm:text-xl text-gray-600 max-w-md mx-auto leading-relaxed">
            Conectando designers de moda a clientes que buscam peças únicas e sustentáveis
          </p>
        </div>

        {/* Illustration/Hero Image Placeholder */}
        <div className="w-full max-w-sm sm:max-w-md lg:max-w-lg mb-8 sm:mb-12">
          <div className="aspect-square bg-gradient-to-br from-primary-100 to-secondary-100 rounded-3xl flex items-center justify-center">
            <div className="text-center">
              <div className="w-24 h-24 sm:w-32 sm:h-32 bg-primary-500 rounded-full mx-auto mb-4 flex items-center justify-center">
                <svg className="w-12 h-12 sm:w-16 sm:h-16 text-white" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
                </svg>
              </div>
              <p className="text-sm sm:text-base text-gray-500 font-medium">
                Moda Sustentável
              </p>
            </div>
          </div>
        </div>

        {/* Features */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 w-full max-w-2xl mb-8 sm:mb-12">
          <div className="text-center p-4 bg-white/50 rounded-2xl">
            <div className="w-12 h-12 bg-secondary-500 rounded-xl mx-auto mb-3 flex items-center justify-center">
              <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
              </svg>
            </div>
            <h3 className="font-semibold text-gray-800 text-sm sm:text-base">Designers Únicos</h3>
          </div>
          
          <div className="text-center p-4 bg-white/50 rounded-2xl">
            <div className="w-12 h-12 bg-accent-500 rounded-xl mx-auto mb-3 flex items-center justify-center">
              <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M17 8C8 10 5.9 16.17 3.82 21.34l1.06.82C6.16 17.4 9 14 17 14V8z"/>
              </svg>
            </div>
            <h3 className="font-semibold text-gray-800 text-sm sm:text-base">Sustentável</h3>
          </div>
          
          <div className="text-center p-4 bg-white/50 rounded-2xl">
            <div className="w-12 h-12 bg-primary-500 rounded-xl mx-auto mb-3 flex items-center justify-center">
              <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M20 6h-2.18c.11-.31.18-.65.18-1a2.996 2.996 0 0 0-5.5-1.65l-.5.67-.5-.68C10.96 2.54 10.05 2 9 2 7.34 2 6 3.34 6 5c0 .35.07.69.18 1H4c-1.11 0-1.99.89-1.99 2L2 19c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V8c0-1.11-.89-2-2-2z"/>
              </svg>
            </div>
            <h3 className="font-semibold text-gray-800 text-sm sm:text-base">Personalizado</h3>
          </div>
        </div>
      </div>

      {/* CTA Buttons - Mobile first */}
      <div className="px-6 pb-8 sm:px-8 lg:px-12 space-y-4">
        <Link href="/signup" className="block">
          <Button 
            variant="primary" 
            size="lg" 
            fullWidth
            className="text-base sm:text-lg font-semibold"
          >
            Começar Agora
          </Button>
        </Link>
        
        <Link href="/login" className="block">
          <Button 
            variant="outline" 
            size="lg" 
            fullWidth
            className="text-base sm:text-lg font-semibold"
          >
            Já tenho conta
          </Button>
        </Link>
      </div>

      {/* Footer */}
      <div className="text-center pb-4 px-6">
        <p className="text-xs sm:text-sm text-gray-500">
          Transformando a moda com sustentabilidade e criatividade
        </p>
      </div>
    </div>
  );
} 