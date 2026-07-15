""" day 2  Exercises """
# Exercice 1: Variables &data types 
full_name = "Genet Tilahun"
age = 24
height = 1.60
is_student = True
favovrite_food = "pizza"


print("                  PERSONAL PROFILE")
print(f"my name is: {full_name},and I am{age} ")
print(f"I stand at{height} meters.")
print(f"student status:{'yes i am currently a student.'}")
print(f"my favorite food is {favovrite_food}")


# Exercise 2: Artimetic operations
print("               ARTHMETIC CALCULATOR")
num1 =float(input("enter the first number: "))
num2 =float(input("enter the second  number: "))

add = num1 + num2
sub = num1 - num2
mult = num1 * num2
div = num1/num2 if num2 !=0 else float('nan')
remain = num1 % num2 if num2 !=0 else float('nan')

print("\n Results:")
print(f"Sum:  {num1} + {num2}  = {add}")
print(f"Difference :    {num1} - {num2}  = {sub}")
print(f"Product :  {num1} * {num2}  = {mult}")
print(f"division :  {num1} / {num2}  = {div}")
print(f"Reminder:  {num1} % {num2}  = {remain}")

# Exercise 3: Type Conversion
print(             "AGE CALCULATOR")
birth_year = (input("Enter Your Birth Year : "))
current_year = 2026
calculat_age = current_year - birth_year

print(f" ou ware born in {birth_year}, you are {calculat_age}, yrars old in {current_year}. ")

# Exercise 4: Simple Decision
print("        PASS OR FAIL CHECK")
score =float(input("Enter your score(0-100): "))
if score>= 50:
    print("Your Result is: pass ")
else:
    ("your Result is: Fail")
