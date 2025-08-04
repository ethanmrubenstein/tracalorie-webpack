import Storage from "./Storage";

class CalorieTracker {
  constructor() {
    this._calorieLimit = Storage.getCalorieLimit();
    this._totalCalories = Storage.getTotalCalories();
    this._meals = Storage.getMeals();
    this._workouts = Storage.getWorkouts();

    this._displayCaloriesLimit();
    this._displayCaloriesTotal();
    this._displayCaloriesConsumed();
    this._displayCaloriesBurned();
    this._displayCaloriesRemaining();
    this._displayCaloriesProgress();
    this._displayMealMessage();
    this._displayWorkoutMessage();

    document.getElementById("limit").value = this._calorieLimit;
  }

  // Public Methods/API //
  addMeal(meal) {
    this._meals.push(meal);
    this._totalCalories += meal.calories;
    Storage.setTotalCalories(this._totalCalories);
    Storage.setMeal(meal);
    this._displayNewMeal(meal);

    this._render();
  }

  addWorkout(workout) {
    this._workouts.push(workout);
    this._totalCalories -= workout.calories;
    Storage.setTotalCalories(this._totalCalories);
    Storage.setWorkout(workout);
    this._displayNewWorkout(workout);

    this._render();
  }

  removeMeal(id) {
    const index = this._meals.findIndex((meal) => meal.id === id);
    if (index !== -1) {
      const meal = this._meals[index];
      this._totalCalories -= meal.calories;
      Storage.setTotalCalories(this._totalCalories);
      this._meals.splice(index, 1);
      Storage.removeMeal(id);
      this._render();
    }
  }

  removeWorkout(id) {
    const index = this._workouts.findIndex((workout) => workout.id === id);
    if (index !== -1) {
      const workout = this._workouts[index];
      this._totalCalories += workout.calories;
      Storage.setTotalCalories(this._totalCalories);
      this._workouts.splice(index, 1);
      Storage.removeWorkout(id);
      this._render();
    }
  }

  reset() {
    this._totalCalories = 0;
    this._meals = [];
    this._workouts = [];
    Storage.clearAll();
    this._render();
  }

  setLimit(limit) {
    this._calorieLimit = limit;
    Storage.setCalorieLimit(limit);
    this._displayCaloriesLimit();
    this._render();
  }

  loadItems() {
    this._meals.forEach((meal) => this._displayNewMeal(meal));
    this._workouts.forEach((workout) => this._displayNewWorkout(workout));
  }

  // Private Methods //
  _displayCaloriesTotal() {
    const totalCaloriesEl = document.getElementById("calories-total");
    totalCaloriesEl.innerHTML = this._totalCalories;
  }

  _displayCaloriesLimit() {
    const caloriesLimitEl = document.getElementById("calories-limit");
    caloriesLimitEl.innerHTML = this._calorieLimit;
  }

  _displayCaloriesConsumed() {
    const caloriesConsumedEl = document.getElementById("calories-consumed");
    const consumed = this._meals.reduce(
      (total, meal) => total + meal.calories,
      0
    );

    caloriesConsumedEl.innerHTML = consumed;
  }

  _displayCaloriesBurned() {
    const caloriesBurnedEl = document.getElementById("calories-burned");
    const burned = this._workouts.reduce(
      (total, workout) => total + workout.calories,
      0
    );

    caloriesBurnedEl.innerHTML = burned;
  }

  _displayCaloriesRemaining() {
    const caloriesRemainingEl = document.getElementById("calories-remaining");
    const progressEl = document.getElementById("calorie-progress");
    const remaining = this._calorieLimit - this._totalCalories;
    caloriesRemainingEl.innerHTML = remaining;

    if (remaining <= 0) {
      caloriesRemainingEl.parentElement.parentElement.classList.remove(
        "bg-light"
      );
      caloriesRemainingEl.parentElement.parentElement.classList.add(
        "bg-danger"
      );
      progressEl.classList.remove("bg-success");
      progressEl.classList.add("bg-danger");
      setTimeout(() => {
        progressEl.parentElement.style.animation = "error 0.5s";
      }, 2000);
    } else {
      caloriesRemainingEl.parentElement.parentElement.classList.add("bg-light");
      caloriesRemainingEl.parentElement.parentElement.classList.remove(
        "bg-danger"
      );
      progressEl.classList.remove("bg-danger");
      progressEl.classList.add("bg-success");
      progressEl.parentElement.style.animation = "";
    }
  }

  _displayCaloriesProgress() {
    const progressEl = document.getElementById("calorie-progress");
    const percentage = (this._totalCalories / this._calorieLimit) * 100;
    const width = Math.min(percentage, 100);
    const root = document.querySelector(":root");
    root.style.setProperty("--calorie-value", `${width}%`);
    progressEl.style.animation = "load 2s normal forwards";
  }

  _displayNewMeal(meal) {
    const mealsEl = document.getElementById("meal-items");
    const mealEl = document.createElement("div");
    mealEl.classList.add("card", "my-2");
    mealEl.setAttribute("data-id", meal.id);
    mealEl.innerHTML = `
<div class="card-body">
	<div class="d-flex align-items-center justify-content-between">
	  <h4 class="mx-1">${meal.name}</h4>
	  <div
	    class="fs-1 bg-primary text-white text-center rounded-2 px-2 px-sm-5"
	  >
	    ${meal.calories}
	  </div>
	  <button class="delete btn btn-danger btn-sm mx-2">
	    <i class="fa-solid fa-xmark"></i>
	  </button>
	</div>
</div>`;

    mealsEl.appendChild(mealEl);
  }

  _displayNewWorkout(workout) {
    const workoutsEl = document.getElementById("workout-items");
    const workoutEl = document.createElement("div");
    workoutEl.classList.add("card", "my-2");
    workoutEl.setAttribute("data-id", workout.id);
    workoutEl.innerHTML = `
<div class="card-body">
	<div class="d-flex align-items-center justify-content-between">
	  <h4 class="mx-1">${workout.name}</h4>
	  <div
	    class="fs-1 bg-secondary text-white text-center rounded-2 px-2 px-sm-5"
	  >
	    ${workout.calories}
	  </div>
	  <button class="delete btn btn-danger btn-sm mx-2">
	    <i class="fa-solid fa-xmark"></i>
	  </button>
	</div>
</div>`;

    workoutsEl.appendChild(workoutEl);
  }

  _displayMealMessage() {
    const mealMessageEl = document.getElementById("meal-message");
    const filterEl = document.getElementById("filter-meals");
    if (this._meals.length === 0) {
      mealMessageEl.innerHTML = "You have no meals for today";
      filterEl.disabled = true;
      filterEl.value = "";
      filterEl.placeholder = "No meals to filter...";
      filterEl.style.cursor = "not-allowed";
    } else {
      mealMessageEl.innerHTML = "";
      filterEl.disabled = false;
      filterEl.placeholder = "Filter Meals...";
      filterEl.style.cursor = "text";
    }
  }

  _displayWorkoutMessage() {
    const workoutMessageEl = document.getElementById("workout-message");
    const filterEl = document.getElementById("filter-workouts");
    if (this._workouts.length === 0) {
      workoutMessageEl.innerHTML = "You have no workouts for today";
      filterEl.disabled = true;
      filterEl.value = "";
      filterEl.placeholder = "No workouts to filter...";
      filterEl.style.cursor = "not-allowed";
    } else {
      workoutMessageEl.innerHTML = "";
      filterEl.disabled = false;
      filterEl.placeholder = "Filter Workouts...";
      filterEl.style.cursor = "text";
    }
  }

  // Render
  _render() {
    this._displayCaloriesTotal();
    this._displayCaloriesConsumed();
    this._displayCaloriesBurned();
    this._displayCaloriesRemaining();
    this._displayCaloriesProgress();
    this._displayMealMessage();
    this._displayWorkoutMessage();
  }
}

export default CalorieTracker;
