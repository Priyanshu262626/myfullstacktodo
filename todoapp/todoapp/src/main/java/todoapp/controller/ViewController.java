package todoapp.controller;

import todoapp.entity.Task;
import todoapp.service.TaskService;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;

import java.util.List;
import java.util.stream.Collectors;

@Controller
public class ViewController {

    private final TaskService taskService;

    public ViewController(TaskService taskService) {
        this.taskService = taskService;
    }

    @GetMapping("/")
    public String index(@RequestParam(required = false, defaultValue = "all") String filter,
                       @RequestParam(required = false, defaultValue = "") String search,
                       Model model) {
        List<Task> tasks = taskService.getAllTasks();
        
        // Apply search filter
        if (!search.isEmpty()) {
            tasks = tasks.stream()
                    .filter(task -> task.getTitle().toLowerCase().contains(search.toLowerCase()))
                    .collect(Collectors.toList());
        }
        
        // Apply status filter
        if ("completed".equals(filter)) {
            tasks = tasks.stream().filter(Task::isCompleted).collect(Collectors.toList());
        } else if ("pending".equals(filter)) {
            tasks = tasks.stream().filter(task -> !task.isCompleted()).collect(Collectors.toList());
        }
        
        model.addAttribute("tasks", tasks);
        model.addAttribute("newTask", new Task());
        model.addAttribute("currentFilter", filter);
        model.addAttribute("searchQuery", search);
        return "index";
    }

    @PostMapping("/create")
    public String createTask(Task task) {
        taskService.createTask(task);
        return "redirect:/";
    }

    @GetMapping("/toggle/{id}")
    public String toggleTaskCompletion(@PathVariable Long id, 
                                      @RequestParam(required = false, defaultValue = "all") String filter,
                                      @RequestParam(required = false, defaultValue = "") String search) {
        Task task = taskService.getTaskById(id);
        task.setCompleted(!task.isCompleted());
        taskService.updateTask(id, task);
        return "redirect:/?filter=" + filter + "&search=" + search;
    }

    @GetMapping("/delete/{id}")
    public String deleteTask(@PathVariable Long id, 
                            @RequestParam(required = false, defaultValue = "all") String filter,
                            @RequestParam(required = false, defaultValue = "") String search) {
        taskService.deleteTask(id);
        return "redirect:/?filter=" + filter + "&search=" + search;
    }
}
