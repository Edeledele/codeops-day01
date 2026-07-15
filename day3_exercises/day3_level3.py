"""
Day 3 Exercises - Level 3 """


# Exercise 8: File Reading & Writing


print("           FILE READING & WRITING")

students_scores = {
    "Abel": 85,
    "Sara": 92,
    "Kebede": 76,
    "Liya": 88,
    "Yonas": 95
}

with open("students.txt", "w") as file:
    for name, score in students_scores.items():
        file.write(f"{name},{score}\n")

print(" Wrote 5 student names and scores to students.txt")

try:
    with open("students.txt", "r") as file:
        lines = file.readlines()

    total_score = 0
    for line in lines:
        name, score = line.strip().split(",")
        total_score += int(score)

    average_score = total_score / len(lines)
    print(f" Average score from file: {average_score:.2f}")

except FileNotFoundError:
    print(" students.txt was not found. Please make sure it was created first.")


# Exercise 9: Error Handling


print("           ERROR HANDLING")

try:
    num1 = float(input("Enter the first number: "))
    num2 = float(input("Enter the second number: "))
    result = num1 / num2
    print(f" Result: {num1} / {num2} = {result}")

except ValueError:
    print(" Error: Please enter valid numbers only.")

except ZeroDivisionError:
    print(" Error: You cannot divide by zero.")

finally:
    print(" Calculation attempt completed.")
