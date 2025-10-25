import Link from "next/link"
import { AuthForms } from "@/components/auth-forms"
import { Package, Shield, Clock, BarChart3 } from "lucide-react"
import { ThemeToggle } from "@/components/theme-toggle"
import { DebugPanel } from "@/components/debug-panel"

export default function LandingPage() {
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
                    PVC Manufacturing Production Management System
                  </h1>
                  <p className="max-w-[600px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                    Streamline your PVC door and window manufacturing with our comprehensive production management
                    system.
                  </p>
                </div>
                <div className="space-y-4">
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div className="flex items-start gap-2">
                      <Shield className="h-6 w-6 text-primary" />
                      <div>
                        <h3 className="font-semibold">Inventory Management</h3>
                        <p className="text-sm text-muted-foreground">
                          Track PVC stock and hardware components with real-time alerts.
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2">
                      <Clock className="h-6 w-6 text-primary" />
                      <div>
                        <h3 className="font-semibold">Production Scheduling</h3>
                        <p className="text-sm text-muted-foreground">
                          Optimize your production timeline and resource allocation.
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2">
                      <Package className="h-6 w-6 text-primary" />
                      <div>
                        <h3 className="font-semibold">Task Management</h3>
                        <p className="text-sm text-muted-foreground">
                          Assign and track tasks for your production team.
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2">
                      <BarChart3 className="h-6 w-6 text-primary" />
                      <div>
                        <h3 className="font-semibold">Analytics & Reporting</h3>
                        <p className="text-sm text-muted-foreground">
                          Gain insights into your production efficiency and costs.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
                <div id="about" className="space-y-2 pt-4">
                  <h2 className="text-2xl font-bold">About Our Company</h2>
                  <p className="text-muted-foreground">
                    We specialize in building high-quality PVC closings for houses, including doors and windows. With
                    years of experience in the industry, we pride ourselves on delivering exceptional products and
                    maintaining efficient production processes.
                  </p>
                  <p className="text-muted-foreground">
                    Our team of skilled professionals is dedicated to ensuring that every product meets our high
                    standards of quality and durability.
                  </p>
                </div>
                <div id="contact" className="pt-4">
                  <h2 className="text-2xl font-bold">Contact Us</h2>
                  <p className="text-muted-foreground">
                    123 Manufacturing Way
                    <br />
                    Industrial District
                    <br />
                    Phone: (555) 123-4567
                    <br />
                    Email: info@pvcmanufacturing.com
                  </p>
                </div>
              </div>
              <div className="flex flex-col justify-center space-y-4 lg:pl-8">
                <AuthForms />
              </div>
            </div>
          </div>
        </section>
      </main>
      <footer className="flex items-center justify-between border-t px-4 py-6 md:px-6">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Package className="h-4 w-4" />
          <span>© 2023 PVC Manufacturing Company. All rights reserved.</span>
        </div>
        <nav className="flex gap-4 text-sm text-muted-foreground">
          <Link href="#" className="hover:underline">
            Terms
          </Link>
          <Link href="#" className="hover:underline">
            Privacy
          </Link>
        </nav>
      </footer>
      <DebugPanel />
    </div>
  )
}
