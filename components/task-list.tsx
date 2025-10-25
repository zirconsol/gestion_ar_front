"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Plus, Clock, Trash2, MoreVertical, UserCheck } from "lucide-react"
import { AddTaskDialog, type Employee, type TaskFormData } from "@/components/add-task-dialog"
import { useToast } from "@/hooks/use-toast"

type Task = {
  id: string
  title: string
  description: string
  status: "Pending" | "In Progress" | "Completed"
  priority: "Low" | "Medium" | "High"
  dueDate: string
  assignedTo: {
    name: string
    avatar?: string
    initials: string
  }
  relatedOrder?: string
}

// Sample employees data
const employees: Employee[] = [
  {
    id: "emp1",
    name: "Mike Johnson",
    initials: "MJ",
    role: "Production Lead",
  },
  {
    id: "emp2",
    name: "Sarah Williams",
    initials: "SW",
    role: "Assembly Specialist",
  },
  {
    id: "emp3",
    name: "David Chen",
    initials: "DC",
    role: "Hardware Technician",
  },
  {
    id: "emp4",
    name: "Lisa Rodriguez",
    initials: "LR",
    role: "Quality Control",
  },
]

// Sample orders data
const orders = [
  { id: "ORD-2023-042", customer: "Johnson Residence" },
  { id: "ORD-2023-043", customer: "Smith Apartments" },
  { id: "ORD-2023-040", customer: "Green Office Building" },
  { id: "ORD-2023-039", customer: "Wilson Home" },
  { id: "ORD-2023-044", customer: "Taylor Construction" },
]

const taskData: Task[] = [
  {
    id: "TASK001",
    title: "Cut PVC profiles for Johnson order",
    description: "Cut all required profiles for the front entry door",
    status: "In Progress",
    priority: "High",
    dueDate: "2023-05-15",
    assignedTo: {
      name: "Mike Johnson",
      initials: "MJ",
    },
    relatedOrder: "ORD-2023-042",
  },
  {
    id: "TASK002",
    title: "Assemble window frames for Smith order",
    description: "Assemble 6 sliding window frames",
    status: "Pending",
    priority: "Medium",
    dueDate: "2023-05-16",
    assignedTo: {
      name: "Sarah Williams",
      initials: "SW",
    },
    relatedOrder: "ORD-2023-043",
  },
  {
    id: "TASK003",
    title: "Install hardware on Green office windows",
    description: "Install locks and handles on all 12 windows",
    status: "Pending",
    priority: "Medium",
    dueDate: "2023-05-17",
    assignedTo: {
      name: "David Chen",
      initials: "DC",
    },
    relatedOrder: "ORD-2023-040",
  },
  {
    id: "TASK004",
    title: "Quality check on Wilson patio door",
    description: "Final inspection before delivery",
    status: "Completed",
    priority: "High",
    dueDate: "2023-05-15",
    assignedTo: {
      name: "Lisa Rodriguez",
      initials: "LR",
    },
    relatedOrder: "ORD-2023-039",
  },
  {
    id: "TASK005",
    title: "Order additional PVC profiles",
    description: "Order brown PVC profiles from supplier",
    status: "Pending",
    priority: "High",
    dueDate: "2023-05-15",
    assignedTo: {
      name: "John Smith",
      initials: "JS",
    },
  },
]

const priorityColors = {
  Low: "bg-blue-50 text-blue-700 border-blue-200",
  Medium: "bg-amber-50 text-amber-700 border-amber-200",
  High: "bg-red-50 text-red-700 border-red-200",
}

export function TaskList() {
  const [filter, setFilter] = useState<string>("all")
  const [tasks, setTasks] = useState<Task[]>(taskData)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [checkedTasks, setCheckedTasks] = useState<string[]>([])
  const { toast } = useToast()

  const filteredTasks = tasks.filter((task) => {
    if (filter === "all") return true
    if (filter === "pending") return task.status === "Pending"
    if (filter === "inProgress") return task.status === "In Progress"
    if (filter === "completed") return task.status === "Completed"
    return true
  })

  const toggleTaskStatus = (taskId: string) => {
    setTasks(
      tasks.map((task) => {
        if (task.id === taskId) {
          const newStatus = task.status === "Completed" ? "Pending" : "Completed"

          // Actualizar la lista de tareas marcadas
          if (newStatus === "Completed") {
            setCheckedTasks((prev) => [...prev, taskId])

            // Mostrar notificación
            toast({
              title: "Tarea completada",
              description: `"${task.title}" ha sido marcada como completada`,
              variant: "success",
            })
          } else {
            setCheckedTasks((prev) => prev.filter((id) => id !== taskId))

            // Mostrar notificación
            toast({
              title: "Tarea pendiente",
              description: `"${task.title}" ha sido marcada como pendiente`,
            })
          }

          return { ...task, status: newStatus }
        }
        return task
      }),
    )
  }

  const handleAddTask = (formData: TaskFormData) => {
    const newTask: Task = {
      id: `TASK${String(tasks.length + 1).padStart(3, "0")}`,
      title: formData.title,
      description: formData.description,
      status: "Pending",
      priority: formData.priority,
      dueDate: formData.dueDate.toISOString().split("T")[0],
      assignedTo: formData.assignedTo
        ? {
            name: formData.assignedTo.name,
            initials: formData.assignedTo.initials,
            avatar: formData.assignedTo.avatar,
          }
        : {
            name: "Unassigned",
            initials: "UN",
          },
      relatedOrder: formData.relatedOrder,
    }

    setTasks([newTask, ...tasks])

    // Mostrar notificación
    toast({
      title: "Tarea creada",
      description: `"${formData.title}" ha sido creada y asignada a ${formData.assignedTo?.name || "Unassigned"}`,
      variant: "success",
    })
  }

  const removeCheckedTasks = () => {
    const removedCount = checkedTasks.length
    setTasks(tasks.filter((task) => !checkedTasks.includes(task.id)))
    setCheckedTasks([])

    // Mostrar notificación
    toast({
      title: "Tareas eliminadas",
      description: `${removedCount} ${removedCount === 1 ? "tarea ha" : "tareas han"} sido eliminadas`,
      variant: "destructive",
    })
  }

  const reassignTask = (taskId: string, newEmployee: Employee) => {
    const taskToReassign = tasks.find((task) => task.id === taskId)

    setTasks(
      tasks.map((task) => {
        if (task.id === taskId) {
          return {
            ...task,
            assignedTo: {
              name: newEmployee.name,
              initials: newEmployee.initials,
              avatar: newEmployee.avatar,
            },
          }
        }
        return task
      }),
    )

    // Mostrar notificación
    if (taskToReassign) {
      toast({
        title: "Tarea reasignada",
        description: `"${taskToReassign.title}" ha sido reasignada a ${newEmployee.name}`,
        variant: "success",
      })
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Select value={filter} onValueChange={setFilter}>
          <SelectTrigger className="w-[150px]">
            <SelectValue placeholder="Filter tasks" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Tasks</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="inProgress">In Progress</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
          </SelectContent>
        </Select>
        <Button size="sm" onClick={() => setDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Add Task
        </Button>
        {checkedTasks.length > 0 && (
          <Button size="sm" variant="destructive" onClick={removeCheckedTasks} className="ml-2">
            <Trash2 className="mr-2 h-4 w-4" />
            Remove Tasks ({checkedTasks.length})
          </Button>
        )}
      </div>

      <div className="space-y-2">
        {filteredTasks.map((task) => (
          <div
            key={task.id}
            className={`group flex items-start gap-2 p-3 rounded-lg border ${
              task.status === "Completed" ? "bg-muted/50" : ""
            }`}
          >
            <Checkbox
              checked={task.status === "Completed"}
              onCheckedChange={() => toggleTaskStatus(task.id)}
              className="mt-1"
            />
            <div className="grid gap-1 flex-1">
              <div className="flex items-start justify-between">
                <div
                  className={`font-medium ${task.status === "Completed" ? "line-through text-muted-foreground" : ""}`}
                >
                  {task.title}
                </div>
                <Badge variant="outline" className={priorityColors[task.priority]}>
                  {task.priority}
                </Badge>
              </div>
              <div className="text-sm text-muted-foreground">{task.description}</div>
              <div className="flex items-center justify-between mt-2">
                <div className="flex items-center gap-2">
                  <Avatar className="h-6 w-6">
                    {task.assignedTo.avatar && (
                      <AvatarImage src={task.assignedTo.avatar || "/placeholder.svg"} alt={task.assignedTo.name} />
                    )}
                    <AvatarFallback className="text-xs">{task.assignedTo.initials}</AvatarFallback>
                  </Avatar>
                  <span className="text-xs text-muted-foreground">{task.assignedTo.name}</span>

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <MoreVertical className="h-3 w-3" />
                        <span className="sr-only">Reassign task</span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="start" className="w-48">
                      <div className="px-2 py-1.5 text-xs font-medium text-muted-foreground">Reassign to:</div>
                      {employees.map((employee) => (
                        <DropdownMenuItem
                          key={employee.id}
                          onClick={() => reassignTask(task.id, employee)}
                          className="flex items-center gap-2"
                          disabled={employee.name === task.assignedTo.name}
                        >
                          <Avatar className="h-5 w-5">
                            {employee.avatar && (
                              <AvatarImage src={employee.avatar || "/placeholder.svg"} alt={employee.name} />
                            )}
                            <AvatarFallback className="text-xs">{employee.initials}</AvatarFallback>
                          </Avatar>
                          <div className="flex flex-col">
                            <span className="text-sm">{employee.name}</span>
                            <span className="text-xs text-muted-foreground">{employee.role}</span>
                          </div>
                          {employee.name === task.assignedTo.name && (
                            <UserCheck className="h-3 w-3 ml-auto text-green-600" />
                          )}
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Clock className="h-3 w-3" />
                  {task.dueDate}
                </div>
              </div>
              {task.relatedOrder && (
                <div className="text-xs text-muted-foreground mt-1">Order: {task.relatedOrder}</div>
              )}
            </div>
          </div>
        ))}
      </div>

      <AddTaskDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onAddTask={handleAddTask}
        employees={employees}
        orders={orders}
      />
    </div>
  )
}
