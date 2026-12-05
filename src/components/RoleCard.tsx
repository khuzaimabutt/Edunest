import { memo } from "react";
import { LucideIcon } from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";

interface RoleCardProps {
  title: string;
  description: string;
  icon: LucideIcon;
  href: string;
  colorClass: string;
}

export const RoleCard = memo(function RoleCard({ title, description, icon: Icon, href, colorClass }: RoleCardProps) {
  const { t } = useTranslation();
  return (
    <motion.div
      whileHover={{ y: -6, scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
    >
      <Link
        to={href}
        className="group flex flex-col p-8 min-h-[240px] bg-card rounded-2xl shadow-card hover:shadow-card-hover transition-all duration-300 border-2 border-border hover:border-primary h-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
      >
        <div className={`w-16 h-16 rounded-2xl ${colorClass} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300 shadow-lg`}>
          <Icon className="w-8 h-8 text-white" />
        </div>
        <h3 className="text-xl font-bold text-foreground mb-2">{title}</h3>
        <p className="text-base text-foreground/75 mb-5 flex-1">{description}</p>
        <div className="flex items-center text-primary-strong font-semibold text-base group-hover:gap-2 transition-all duration-300">
          {t("roleCard.enterPortal")}
          <svg
            className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform duration-300"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </div>
      </Link>
    </motion.div>
  );
});
