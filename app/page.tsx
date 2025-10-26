'use client';

import { useState } from "react";
import Link from "next/link";
import { AuthForms } from "@/components/auth-forms";
import { Package, Shield, Clock, BarChart3, Settings } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { DebugPanel } from "@/components/debug-panel";
import { ApiConfigDialog } from "@/components/api-config-dialog";
import { Button } from "@/components/ui/button";

export default function LandingPage() {
  // Estado para mostrar el resultado del ping
  const [pingResult, setPingResult] = useState<string>("(sin probar)");
  const [isConfigDialogOpen, setIsConfigDialogOpen] = useState(false);

  const testPing = async () => {
    try {
      // Gracias al rewrite, NO ponemos IP: va a /auth/ping y Next lo manda al backend
      const res = await fetch("/auth/ping", { cache: "no-store" });
      const data = await res.json();
      setPingResult(JSON.stringify(data, null, 2));
    } catch {
      setPingResult("Error conectando con el backend");
    }
  };

  return (
    <div className="flex min-h-screen flex-col">
      <header className="flex h-16 items-center border-b px-4 md:px-6">
        <div className="flex items-center gap-2 font-semibold">
          <Package className="h-6 w-6" />
          <span>PVC Production Manager</span>
        </div>
        <nav className="ml-auto flex gap-4 items-center">
          <Link href="#features" className="text-sm font-medium text-muted-foreground hover:text-foreground">
            Features
          </Link>
          <Link href="#about" className="text-sm font-medium text-muted-foreground hover:text-foreground">
            About Us
          </Link>
          <Link href="#contact" className="text-sm font-medium text-muted-foreground hover:text-foreground">
            Contact
          </Link>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsConfigDialogOpen(true)}
            className="gap-2"
          >
            <Settings className="h-4 w-4" />
            Backend
          </Button>
          <ThemeToggle />
        </nav>
      </header>

      <main className="flex-1">
        <section className="w-full py-12 md:py-24 lg:py-32">
          <div className="container px-4 md:px-6">
            <div className="grid gap-6 lg:grid-cols-2 lg:gap-12">
              <div className="flex flex-col justify-center space-y-4">
                <div className="space-y-2">
                  <h1 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl">
                    Aberturas Romano S.A.
                  </h1>
                  <p className="max-w-[600px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                  Gestiona el proceso de manufactura con nuestro sistema productivo disenado para carpinteria de PVC.
                    system.
                  </p>
                </div>

                <div id="features" className="space-y-4">
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div className="flex items-start gap-2">
                      <Shield className="h-6 w-6 text-primary" />
                      <div>
                        <h3 className="font-semibold">Gestion de Inventario</h3>
                        <p className="text-sm text-muted-foreground">
                          Controla el inventario de materiales y productos con alertas en tiempo real.
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2">
                      <Clock className="h-6 w-6 text-primary" />
                      <div>
                        <h3 className="font-semibold">Planificación de Producción</h3>
                        <p className="text-sm text-muted-foreground">
                          Optimiza el cronograma de producción y la asignación de recursos.
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2">
                      <Package className="h-6 w-6 text-primary" />
                      <div>
                        <h3 className="font-semibold">Gestión de Tareas</h3>
                        <p className="text-sm text-muted-foreground">
                          Asigna y controla las tareas para tu equipo de producción.
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2">
                      <BarChart3 className="h-6 w-6 text-primary" />
                      <div>
                        <h3 className="font-semibold">Análisis y Reportes</h3>
                        <p className="text-sm text-muted-foreground">
                          Obtén insights sobre la eficiencia de producción y los costos.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div id="about" className="space-y-2 pt-4">
                  <h2 className="text-2xl font-bold">Sobre Nosotros</h2>
                  <p className="text-muted-foreground">
                    Con más de 10 años de experiencia en la industria, nos orgullecemos de entregar productos de alta calidad y procesos de producción eficientes.
                  </p>
                  <p className="text-muted-foreground">
                    Nuestro equipo de profesionales dedicados a garantizar que cada producto cumpla con nuestros altos
                    estándares de calidad y durabilidad.
                  </p>
                </div>

                <div id="contact" className="pt-4">
                  <h2 className="text-2xl font-bold">Contactanos</h2>
                  <p className="text-muted-foreground">
                    Direccion a insertar
                    <br />
                    Phone: (2964) 487261
                    <br />
                    Email: romano688@hotmail.com
                  </p>
                </div>
              </div>

              <div className="flex flex-col justify-center space-y-4 lg:pl-8">
                <AuthForms />

                {/* --- Bloque de prueba de conexión --- */}
                <div className="rounded-2xl border p-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold">Backend connectivity</h3>
                    <button
                      onClick={testPing}
                      className="rounded-xl border px-3 py-1 text-sm hover:bg-muted"
                    >
                      Probar /auth/ping
                    </button>
                  </div>
                  <pre className="mt-3 text-xs text-muted-foreground whitespace-pre-wrap break-words">
                    {pingResult}
                  </pre>
                </div>
                {/* --- fin bloque --- */}
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="flex items-center justify-between border-t px-4 py-6 md:px-6">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Package className="h-4 w-4" />
          <span>© 2025 Aberturas Romano S.A. Todos los derechos reservados.</span>
        </div>
        <nav className="flex gap-4 text-sm text-muted-foreground">
          <Link href="#" className="hover:underline">Términos y Condiciones</Link>
          <Link href="#" className="hover:underline">Política de Privacidad</Link>
        </nav>
      </footer>

      <DebugPanel />
      
      {/* Diálogo de configuración del backend */}
      <ApiConfigDialog
        open={isConfigDialogOpen}
        onOpenChange={setIsConfigDialogOpen}
      />
    </div>
  );
}
