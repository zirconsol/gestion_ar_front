import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Package, Calendar } from "lucide-react"
import Link from "next/link"
import { ProductionSchedule } from "@/components/production-schedule"
import { ThemeToggle } from "@/components/theme-toggle"
import { OrdersTable } from "@/components/orders-table"

export default function ProductionPage() {
  return (
    <div className="flex min-h-screen w-full flex-col">
      <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-background px-4 md:px-6">
        <Link href="/dashboard" className="flex items-center gap-2 font-semibold">
          <Package className="h-6 w-6" />
          <span>PVC Production Manager</span>
        </Link>
        <nav className="ml-auto flex gap-2 items-center">
          <Button variant="outline" size="sm" asChild>
            <Link href="/inventory">Inventory</Link>
          </Button>
          <Button variant="outline" size="sm" asChild>
            <Link href="/production" className="font-bold">
              Production
            </Link>
          </Button>
          <Button variant="outline" size="sm" asChild>
            <Link href="/tasks">Tasks</Link>
          </Button>
          <Button variant="outline" size="sm" asChild>
            <Link href="/reports">Reports</Link>
          </Button>
          <Button variant="outline" size="sm" asChild>
            <Link href="/">Logout</Link>
          </Button>
          <ThemeToggle />
        </nav>
      </header>
      <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">Production Schedule</h1>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Scheduled</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">12</div>
              <p className="text-xs text-muted-foreground">8 windows, 4 doors</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">In Progress</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">18</div>
              <p className="text-xs text-muted-foreground">12 doors, 6 windows</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Completed This Month</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">42</div>
              <p className="text-xs text-muted-foreground">+15% from last month</p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="schedule">
          <TabsList>
            <TabsTrigger value="schedule">Schedule</TabsTrigger>
            <TabsTrigger value="orders">Orders</TabsTrigger>
            <TabsTrigger value="capacity">Capacity Planning</TabsTrigger>
          </TabsList>
          <TabsContent value="schedule" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Production Schedule</CardTitle>
                <CardDescription>View and manage your production schedule</CardDescription>
              </CardHeader>
              <CardContent className="h-[600px] p-4">
                <ProductionSchedule detailed />
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="orders" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Órdenes en Proceso y Programadas</CardTitle>
                <CardDescription>Visualiza todas las órdenes en estado "Scheduled" o "In Progress" (incluyendo los mocks)</CardDescription>
              </CardHeader>
              <CardContent>
                <OrdersTable />
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="capacity" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Capacity Planning</CardTitle>
                <CardDescription>Plan your production capacity</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[600px] flex items-center justify-center text-muted-foreground">
                  Capacity planning interface would go here
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
