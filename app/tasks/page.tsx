import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Package, Users } from "lucide-react"
import Link from "next/link"
import { TaskList } from "@/components/task-list"
import { ThemeToggle } from "@/components/theme-toggle"

export default function TasksPage() {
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
            <Link href="/production">Production</Link>
          </Button>
          <Button variant="outline" size="sm" asChild>
            <Link href="/tasks" className="font-bold">
              Tasks
            </Link>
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
          <h1 className="text-2xl font-bold">Task Management</h1>
          <div className="flex gap-2">
            <Button variant="outline" size="sm">
              <Users className="mr-2 h-4 w-4" />
              Assign Tasks
            </Button>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Pending Tasks</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">12</div>
              <p className="text-xs text-muted-foreground">3 high priority</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">In Progress</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">8</div>
              <p className="text-xs text-muted-foreground">2 high priority</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Completed Today</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">15</div>
              <p className="text-xs text-muted-foreground">+5 from yesterday</p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="all">
          <TabsList>
            <TabsTrigger value="all">All Tasks</TabsTrigger>
            <TabsTrigger value="team-a">Team A</TabsTrigger>
            <TabsTrigger value="team-b">Team B</TabsTrigger>
            <TabsTrigger value="team-c">Team C</TabsTrigger>
          </TabsList>
          <TabsContent value="all" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Task List</CardTitle>
                <CardDescription>View and manage tasks for all teams</CardDescription>
              </CardHeader>
              <CardContent>
                <TaskList />
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="team-a" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Team A Tasks</CardTitle>
                <CardDescription>View and manage tasks for Team A</CardDescription>
              </CardHeader>
              <CardContent>
                <TaskList />
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="team-b" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Team B Tasks</CardTitle>
                <CardDescription>View and manage tasks for Team B</CardDescription>
              </CardHeader>
              <CardContent>
                <TaskList />
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="team-c" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Team C Tasks</CardTitle>
                <CardDescription>View and manage tasks for Team C</CardDescription>
              </CardHeader>
              <CardContent>
                <TaskList />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
