import Drawer from './Drawer';

/**
 * Kept for the existing screens: same props as before, but it now slides in
 * from the right as a drawer instead of popping up in the middle of the page.
 */
const Modal = ({
  isOpen,
  onClose,
  title,
  subtitle,
  icon,
  children,
  size = 'md',
  showCloseButton = true,
  closeOnClickOutside = true,
  footer = null,
}) => (
  <Drawer
    open={!!isOpen}
    onClose={onClose}
    title={title}
    subtitle={subtitle}
    icon={icon}
    size={size}
    footer={footer}
    showClose={showCloseButton}
    closeOnOverlay={closeOnClickOutside}
  >
    {children}
  </Drawer>
);

export default Modal;
