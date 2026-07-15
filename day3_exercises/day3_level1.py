"""
Day 3 Exercises - Level 1: """


# Exercise 1: Lists & Tuples

foods = ["Pizza", "Pasta", "Injera", "Sushi", "Tacos", "Burger"]

print("           LISTS & TUPLES")
print(f" First food: {foods[0]}")
print(f" Last food: {foods[-1]}")

foods.append("Ice Cream")
print(f"After append -> {foods}")

removed_food = foods.pop(1)
print(f"Removed '{removed_food}' using .pop() -> {foods}")

ethiopia_coordinates = (9.1450, 40.4897)  
latitude, longitude = ethiopia_coordinates
print(f" Ethiopia's coordinates -> Latitude: {latitude}, Longitude: {longitude}")



# Exercise 2: Dictionaries


print("           DICTIONARIES")

student = {
    "name": "Sara Bekele",
    "age": 20,
    "grade": "A",
    "city": "Addis Ababa",
    "department": "Computer Science"
}

print(f"👤 Name: {student['name']}")
print(f"🏫 Department: {student['department']}")
print(f"📊 Grade: {student['grade']}")

student["phone"] = "0987654321"
print(f"Added phone number -> {student['phone']}")

student["grade"] = "A+"
print(f"Updated grade -> {student['grade']}")
print(f"Full record: {student}")
print("=" * 50)


# Exercise 3: Sets


print("           SETS")

names_with_duplicates = ["Abel", "Sara", "Abel", "Kebede", "Sara", "Liya"]
print(f"Original list (with duplicates): {names_with_duplicates}")

unique_names = set(names_with_duplicates)
print(f"After converting to a set (duplicates removed): {unique_names}")

unique_names.add("Yonas")
print(f"After adding 'Yonas': {unique_names}")
print("=" * 50)