""" Day 2 Exercises - level2"""

#Exercise5: Grade classifier

print("       GRADE CLASSIFIER")
score =float(input("Enter your score(0-100): "))

if score >=90:
    grade ="A"
elif score >=75:
    grade = "B"
elif score >=50:
    grade = "C"
else:
    grade ="F"

    print(f"Your grade: {grade} ")


#Exercise ^: Number Pattern 

print("              NUMBER PATTERNS")
print("All numbers 1-20:")
for n in range(1,21):
    print(n, end=" ")
print("\n\nOdd numbers only:")
for n in range(1,21):
    if n % 2 != 0:
        print(n, end=" ")

print("\n\nNumbers divisible by 5:")
for n in range(1, 21):
    if n % 2!=0:
        if n % 5 == 0:
            print(n, end=" ")


#Exercise 7: while loop Practice 

print("      SUM UNTIL ZERO")
total = 0
while True:
    num = float(input("Enter a positive number (0 up to 100): "))
    if num ==0:
        break
    total += num
print(f"total sum: {total}")

#Exercise 8: Function 

print("    FUNCTION ")
def greet(name):
    print(f"Welcome, {name} ")

def square(number):
    return number * number

def is_even(number):
    return number % 2 ==  0 

greet("sara")
print(f"Square of 6 : {square(6)}")
print(f"is 7 even? {is_even(7)}")
print(f"is 8 even? {is_even}" )
