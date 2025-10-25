import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ClipboardList, Package, AlertTriangle, CheckCircle2, Plus } from "lucide-react"
import { InventoryLevels } from "@/components/inventory-levels"
import { ProductionSchedule } from "@/components/production-schedule"
import { TaskList } from "@/components/task-list"
import { ThemeToggle } from "@/components/theme-toggle"
import { ProtectedRoute } from "@/components/protected-route"
import { UserMenu } from "@/components/user-menu"

export default function Dashboard() {
  return (
    <ProtectedRoute>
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
              <Link href="/production">Production</Link>
            </Button>
            <Button variant="outline" size="sm" asChild>
              <Link href="/tasks">Tasks</Link>
            </Button>
            <Button variant="outline" size="sm" asChild>
              <Link href="/reports">Reports</Link>
            </Button>
            <ThemeToggle />
            <UserMenu />
          </nav>
        </header>
        <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Total Orders</CardTitle>
                <ClipboardList className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">42</div>
                <p className="text-xs text-muted-foreground">+8% from last month</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">In Production</CardTitle>
                <Package className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">18</div>
                <p className="text-xs text-muted-foreground">12 doors, 6 windows</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Low Stock Items</CardTitle>
                <AlertTriangle className="h-4 w-4 text-amber-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">5</div>
                <p className="text-xs text-muted-foreground">3 PVC profiles, 2 hardware items</p>
                <Button size="sm" variant="outline" className="mt-2 w-full" asChild>
                  <Link href="/inventory?filter=lowstock">Review Stock</Link>
                </Button>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Completed Today</CardTitle>
                <CheckCircle2 className="h-4 w-4 text-green-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">7</div>
                <p className="text-xs text-muted-foreground">4 doors, 3 windows</p>
              </CardContent>
            </Card>
          </div>
          <Tabs defaultValue="overview">
            <TabsList className="grid w-full grid-cols-3 lg:w-[400px]">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="inventory">Inventory</TabsTrigger>
              <TabsTrigger value="production">Production</TabsTrigger>
            </TabsList>
            <TabsContent value="overview" className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
                <Card className="lg:col-span-4">
                  <CardHeader className="flex flex-row items-center justify-between">
                    <div>
                      <CardTitle>Production Schedule</CardTitle>
                      <CardDescription>Upcoming production tasks for the next 7 days</CardDescription>
                    </div>
                    <Button size="sm" variant="outline" asChild>
                      <Link href="/production">
                        <Plus className="mr-2 h-4 w-4" />
                        Add
                      </Link>
                    </Button>
                  </CardHeader>
                  <CardContent>
                    <ProductionSchedule />
                  </CardContent>
                </Card>
                <Card className="lg:col-span-3">
                  <CardHeader className="flex flex-row items-center justify-between">
                    <div>
                      <CardTitle>Tasks</CardTitle>
                      <CardDescription>Current tasks assigned to your team</CardDescription>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <TaskList />
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
            <TabsContent value="inventory" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Inventory Levels</CardTitle>
                  <CardDescription>Current stock levels of PVC profiles and hardware</CardDescription>
                </CardHeader>
                <CardContent>
                  <InventoryLevels />
                </CardContent>
              </Card>
            </TabsContent>
            <TabsContent value="production" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Production Schedule</CardTitle>
                  <CardDescription>Detailed view of the production schedule</CardDescription>
                </CardHeader>
                <CardContent className="h-[500px]">
                  <ProductionSchedule detailed />
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </main>
      </div>
    </ProtectedRoute>
  )
}
