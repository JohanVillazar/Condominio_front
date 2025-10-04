
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, UserPlus, Calendar, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/use-toast';
import CreateExcursionModal from './CreateExcursionModal';
import CreateUserModal from "../Pages/CreateUserModal";

const QuickActions = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);

  const actions = [
    {
      title: "Crear Bus",
      description: "Crear una nueva Excursión",
      icon: Plus,
      action: () => setIsModalOpen(true),
    },
    {
      title: "Agregar nuevo Usuario",
      description: "Registrar nuevo vendedor",
      icon: UserPlus,
      action: () => setIsUserModalOpen(true),
    },
  ];

  return (
    <div className="bg-[#DFDFDF] rounded-xl p-6 border-1 border-[#DF5D17] shadow-md">
      <h2 className="text-xl font-bold text-black mb-6">Acciones Rápidas</h2>

      <div className="space-y-4">
        {actions.map((action, index) => {
          const Icon = action.icon;

          return (
            <motion.div
              key={action.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.1 * index }}
              whileHover={{ scale: 1.02 }}
            >
              <Button
                onClick={action.action}
                className="group w-full p-4 h-auto bg-white hover:bg-gray-50 border-1 border-[#DF5D17] rounded-lg transition-all duration-300 hover:shadow-[0_0_15px_#DF5D17]"
                variant="outline"
              >
                <div className="flex items-center space-x-4 w-full">
                  {/* Icono */}
                  <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center border border-[#DF5D17] group-hover:shadow-[0_0_10px_#DF5D17] transition-all duration-300">
                    <Icon className="w-6 h-6 text-[#DF5D17]" />
                  </div>
                  {/* Texto */}
                  <div className="text-left">
                    <h3 className="text-black font-semibold">{action.title}</h3>
                    <p className="text-gray-600 text-sm">{action.description}</p>
                  </div>
                </div>
              </Button>
            </motion.div>
          );
        })}
      </div>

      {/* Modales */}
      <CreateExcursionModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
      <CreateUserModal
        isOpen={isUserModalOpen}
        onClose={() => setIsUserModalOpen(false)}
      />
    </div>
  );
};

export default QuickActions;