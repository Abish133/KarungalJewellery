import { Outlet, useLocation } from 'react-router-dom';
import { motion as _motion } from 'framer-motion';
import { GiJewelCrown, GiDiamonds, GiCutDiamond } from 'react-icons/gi';

const AuthLayout = () => {
  const location = useLocation();
  const isSetup = location.pathname === '/setup';
  const maxWidth = isSetup ? 'sm:max-w-2xl' : 'sm:max-w-md';
  return (
    <div className="min-h-screen bg-gradient-to-b from-luxury-charcoal via-gray-900 to-black flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Luxury pattern overlay */}
      <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgdmlld0JveD0iMCAwIDYwIDYwIj48cGF0aCBkPSJNMzAgMjEuMjNMMjEuMjMgMzAgMzAgMzguNzcgMzguNzcgMzAgMzAgMjEuMjN6TTExLjIzIDMwTDMwIDQ4Ljc3IDQ4Ljc3IDMwIDMwIDExLjIzIDExLjIzIDMweiIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjRDRBRjM3IiBzdHJva2Utb3BhY2l0eT0iMC4wNSIgc3Ryb2tlLXdpZHRoPSIyIi8+PC9zdmc+')] opacity-20"></div>
      
      {/* Decorative elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0">
        {/* Glowing orbs */}
        <div className="absolute w-96 h-96 rounded-full bg-gold/10 blur-3xl -top-20 -left-20 animate-pulse-slow"></div>
        <div className="absolute w-96 h-96 rounded-full bg-gold/10 blur-3xl -bottom-20 -right-20 animate-pulse-slow animation-delay-2000"></div>
        
        {/* Rotating jewelry icons */}
        <_motion.div 
          className="absolute top-1/4 left-1/4 transform -translate-x-1/2 -translate-y-1/2"
          animate={{ rotate: 360 }}
          transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
        >
          <GiJewelCrown className="text-gold-lighter w-40 h-40 opacity-5" />
        </_motion.div>
        <_motion.div 
          className="absolute bottom-1/4 right-1/4 transform translate-x-1/2 translate-y-1/2"
          animate={{ rotate: -360 }}
          transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
        >
          <GiCutDiamond className="text-gold-lighter w-32 h-32 opacity-5" />
        </_motion.div>
        
        {/* Gold accent lines */}
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-gold/30 to-transparent"></div>
        <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-gold/30 to-transparent"></div>
        <div className="absolute top-0 left-0 h-full w-1 bg-gradient-to-b from-transparent via-gold/30 to-transparent"></div>
        <div className="absolute top-0 right-0 h-full w-1 bg-gradient-to-b from-transparent via-gold/30 to-transparent"></div>
        
        {/* Floating diamonds background */}
        {[...Array(6)].map((_, i) => (
          <_motion.div
            key={i}
            className="absolute text-gold/5"
            initial={{ 
              x: `${Math.random() * 100}%`, 
              y: `${Math.random() * 100}%`,
              scale: 0.5 + Math.random() * 0.5
            }}
            animate={{ 
              y: [`${Math.random() * 100}%`, `${Math.random() * 100}%`],
              x: [`${Math.random() * 100}%`, `${Math.random() * 100}%`],
              rotate: Math.random() > 0.5 ? 360 : -360
            }}
            transition={{ 
              duration: 20 + Math.random() * 30, 
              repeat: Infinity, 
              repeatType: "reverse",
              ease: "easeInOut"
            }}
          >
            <GiDiamonds size={30 + Math.random() * 40} />
          </_motion.div>
        ))}
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md z-10">
        <_motion.div 
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="flex flex-col items-center"
        >
          {/* Logo container with shine effect */}
          <div className="relative w-24 h-24 mb-3 overflow-hidden">
            <div className="absolute inset-0 rounded-full bg-gradient-luxury shadow-gold border border-gold/30"></div>
            
            {/* Crown icon */}
            <div className="absolute inset-0 flex items-center justify-center">
              <GiJewelCrown className="text-white w-12 h-12 z-10" />
            </div>
            
            {/* Animated shine effect */}
            <_motion.div 
              className="absolute inset-0 bg-white/20 w-full h-full"
              initial={{ x: "-100%", rotate: 25 }}
              animate={{ x: "200%" }}
              transition={{ 
                duration: 1.5, 
                repeat: Infinity, 
                repeatDelay: 5
              }}
              style={{ width: "150%", left: "-25%" }}
            />
          </div>
          
          {/* Heading with gold ornaments */}
          <div className="relative">
            <div className="flex items-center mb-1">
              <div className="h-0.5 w-6 bg-gradient-luxury rounded-full mr-2"></div>
              <h1 className="text-4xl font-heading text-gold text-center tracking-wide">
               JEWELRY
              </h1>
              <div className="h-0.5 w-6 bg-gradient-luxury rounded-full ml-2"></div>
            </div>
            <div className="flex justify-center">
              <div className="mt-1 w-32 h-0.5 bg-gradient-luxury rounded-full"></div>
            </div>
          </div>
          
          {/* Ornate decoration */}
          <div className="mt-3 text-gold/60 flex items-center">
            <span className="text-sm mx-2">✦</span>
            <div className="h-px w-16 bg-gradient-luxury"></div>
            <span className="text-sm mx-2">✦</span>
          </div>
        </_motion.div>
      </div>

      <_motion.div 
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className={`mt-8 sm:mx-auto sm:w-full ${maxWidth} z-10`}
      >
        {/* Card with glass morphism and gold border */}
        <div className="backdrop-blur-md bg-white/90 py-8 px-8 rounded-xl shadow-luxury border border-gold/20 relative overflow-hidden">
          {/* Decorative corner accents */}
          <div className="absolute top-0 left-0 w-6 h-6 border-t-2 border-l-2 border-gold/30 rounded-tl-sm"></div>
          <div className="absolute top-0 right-0 w-6 h-6 border-t-2 border-r-2 border-gold/30 rounded-tr-sm"></div>
          <div className="absolute bottom-0 left-0 w-6 h-6 border-b-2 border-l-2 border-gold/30 rounded-bl-sm"></div>
          <div className="absolute bottom-0 right-0 w-6 h-6 border-b-2 border-r-2 border-gold/30 rounded-br-sm"></div>
          
          <Outlet />
        </div>
      </_motion.div>
    </div>
  );
};

export default AuthLayout; 